"use strict";
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");
const { getUserFromEvent } = require("../../utils/authMiddleware");

const CART_TABLE = process.env.CART_TABLE || "Cart";

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const cartId = user.userId;
    const body = JSON.parse(event.body || "{}");
    const { productId, quantity } = body;

    if (!productId || !quantity) {
      return buildResponse(400, { message: "productId and quantity are required" });
    }

    const params = {
      TableName: CART_TABLE,
      Key: { cartId }
    };

    const result = await dynamoDb.get(params).promise();
    const existingCart = result.Item || { cartId, items: [] };

    const items = existingCart.items || [];
    const index = items.findIndex((it) => it.productId === productId);
    if (index >= 0) {
      items[index].quantity += quantity;
    } else {
      items.push({ productId, quantity });
    }

    const putParams = {
      TableName: CART_TABLE,
      Item: { cartId, items }
    };

    await dynamoDb.put(putParams).promise();

    return buildResponse(200, { message: "Item added to cart", cartId, items });
  } catch (err) {
    console.error("addToCart error", err);
    if (err.message && err.message.startsWith("Missing Authorization")) {
      return buildResponse(401, { message: err.message });
    }
    return buildResponse(500, { message: "Internal server error" });
  }
};
