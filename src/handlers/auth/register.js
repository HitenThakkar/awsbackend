"use strict";
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");

const USERS_TABLE = process.env.USERS_TABLE || "Users";

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { name, email, password } = body;

    if (!name || !email || !password) {
      return buildResponse(400, { message: "name, email and password are required" });
    }

    // use scan + filter (simple + works without index)
    const scanParams = {
      TableName: USERS_TABLE,
      FilterExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": email.toLowerCase()
      }
    };

    const existing = await dynamoDb.scan(scanParams).promise();
    if (existing.Items && existing.Items.length > 0) {
      return buildResponse(400, { message: "User already exists with this email" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    const putParams = {
      TableName: USERS_TABLE,
      Item: {
        userId,
        name,
        email: email.toLowerCase(),
        passwordHash
      }
    };

    await dynamoDb.put(putParams).promise();

    return buildResponse(201, { message: "User registered successfully", userId });
  } catch (err) {
    console.error("Register error", err);
    return buildResponse(500, { message: "Internal server error" });
  }
};
