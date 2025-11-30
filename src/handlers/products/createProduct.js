"use strict";
const { v4: uuidv4 } = require("uuid");
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");

const PRODUCTS_TABLE = process.env.PRODUCTS_TABLE || "Products";

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { name, price, category, imageUrl, description } = body;

    if (!name || !price) {
      return buildResponse(400, { message: "name and price are required" });
    }

    const productId = uuidv4();

    const params = {
      TableName: PRODUCTS_TABLE,
      Item: {
        productId,
        name,
        price,
        category: category || null,
        imageUrl: imageUrl || null,
        description: description || null
      }
    };

    await dynamoDb.put(params).promise();

    return buildResponse(201, { message: "Product created", productId });
  } catch (err) {
    console.error("createProduct error", err);
    return buildResponse(500, { message: "Internal server error" });
  }
};
