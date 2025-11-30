"use strict";
const { v4: uuidv4 } = require("uuid");
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");
const { getUserFromEvent } = require("../../utils/authMiddleware");

const ORDERS_TABLE = process.env.ORDERS_TABLE || "Orders";
const CART_TABLE = process.env.CART_TABLE || "Cart";

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const userId = user.userId;

    const cartParams = {
      TableName: CART_TABLE,
      Key: { cartId: userId }
    };

    const cartResult = await dynamoDb.get(cartParams).promise();
    const cart = cartResult.Item;

    if (!cart || !cart.items || cart.items.length === 0) {
      return buildResponse(400, { message: "Cart is empty" });
    }

    const body = JSON.parse(event.body || "{}");
    const { totalAmount } = body;
    if (!totalAmount) {
      return buildResponse(400, { message: "totalAmount is required" });
    }

    const orderId = uuidv4();
    const orderItem = {
      orderId,
      userId,
      items: cart.items,
      totalAmount,
      createdAt: new Date().toISOString()
    };

    const orderParams = {
      TableName: ORDERS_TABLE,
      Item: orderItem
    };

    await dynamoDb.put(orderParams).promise();

    const clearCartParams = {
      TableName: CART_TABLE,
      Item: { cartId: userId, items: [] }
    };

    await dynamoDb.put(clearCartParams).promise();

    return buildResponse(201, { message: "Order placed", orderId });
  } catch (err) {
    console.error("placeOrder error", err);
    if (err.message && err.message.startsWith("Missing Authorization")) {
      return buildResponse(401, { message: err.message });
    }
    return buildResponse(500, { message: "Internal server error" });
  }
};
