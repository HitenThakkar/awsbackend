"use strict";
const bcrypt = require("bcryptjs");
const { dynamoDb } = require("../../config/db");
const { buildResponse } = require("../../utils/response");
const { signToken } = require("../../config/jwt");

const USERS_TABLE = process.env.USERS_TABLE || "Users";

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { email, password } = body;

    if (!email || !password) {
      return buildResponse(400, { message: "email and password are required" });
    }

    const params = {
      TableName: USERS_TABLE,
      IndexName: "email-index",
      KeyConditionExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": email.toLowerCase()
      }
    };

    const result = await dynamoDb.query(params).promise();
    const user = result.Items && result.Items[0];

    if (!user) {
      return buildResponse(401, { message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return buildResponse(401, { message: "Invalid credentials" });
    }

    const token = signToken({ userId: user.userId, email: user.email, name: user.name });

    return buildResponse(200, {
      message: "Login successful",
      token,
      user: {
        userId: user.userId,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error("Login error", err);
    return buildResponse(500, { message: "Internal server error" });
  }
};
