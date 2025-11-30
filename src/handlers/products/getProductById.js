"use strict";
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");

const PRODUCTS_TABLE = process.env.PRODUCTS_TABLE || "Products";

exports.handler = async (event) => {
  try {
    const productId = event.pathParameters?.id;
    if (!productId) {
      return buildResponse(400, { message: "Product id required" });
    }

    const params = {
      TableName: PRODUCTS_TABLE,
      Key: { productId }
    };

    const result = await dynamoDb.get(params).promise();
    if (!result.Item) {
      return buildResponse(404, { message: "Product not found" });
    }

    return buildResponse(200, result.Item);
  } catch (err) {
    console.error("getProductById error", err);
    return buildResponse(500, { message: "Internal server error" });
  }
};
