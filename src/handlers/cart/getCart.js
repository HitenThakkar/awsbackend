"use strict";
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");
const { getUserFromEvent } = require("../../utils/authMiddleware");

const CART_TABLE = process.env.CART_TABLE || "Cart";

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const cartId = user.userId;

    const params = {
      TableName: CART_TABLE,
      Key: { cartId }
    };

    const result = await dynamoDb.get(params).promise();
    const cart = result.Item || { cartId, items: [] };

    return buildResponse(200, cart);
  } catch (err) {
    console.error("getCart error", err);
    if (err.message && err.message.startsWith("Missing Authorization")) {
      return buildResponse(401, { message: err.message });
    }
    return buildResponse(500, { message: "Internal server error" });
  }
};
