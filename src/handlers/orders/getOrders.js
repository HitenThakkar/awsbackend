"use strict";
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");
const { getUserFromEvent } = require("../../utils/authMiddleware");

const ORDERS_TABLE = process.env.ORDERS_TABLE || "Orders";

exports.handler = async (event) => {
  try {
    const user = getUserFromEvent(event);
    const userId = user.userId;

    const params = {
      TableName: ORDERS_TABLE,
      IndexName: "userId-index",
      KeyConditionExpression: "userId = :uid",
      ExpressionAttributeValues: {
        ":uid": userId
      }
    };

    const result = await dynamoDb.query(params).promise();

    return buildResponse(200, { items: result.Items || [] });
  } catch (err) {
    console.error("getOrders error", err);
    if (err.message && err.message.startsWith("Missing Authorization")) {
      return buildResponse(401, { message: err.message });
    }
    return buildResponse(500, { message: "Internal server error" });
  }
};
