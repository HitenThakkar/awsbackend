"use strict";
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");

const PRODUCTS_TABLE = process.env.PRODUCTS_TABLE || "Products";

exports.handler = async () => {
  try {
    const params = {
      TableName: PRODUCTS_TABLE
    };
    const result = await dynamoDb.scan(params).promise();
    return buildResponse(200, { items: result.Items || [] });
  } catch (err) {
    console.error("getProducts error", err);
    return buildResponse(500, { message: "Internal server error" });
  }
};
