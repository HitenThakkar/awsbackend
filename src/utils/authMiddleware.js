"use strict";
const { verifyToken } = require("../config/jwt");

const getUserFromEvent = (event) => {
  const authHeader = event.headers?.Authorization || event.headers?.authorization;
  if (!authHeader) {
    throw new Error("Missing Authorization header");
  }
  const parts = authHeader.split(" ");
  if (parts.length !== 2 || parts[0] !== "Bearer") {
    throw new Error("Invalid Authorization header format");
  }
  const token = parts[1];
  const decoded = verifyToken(token);
  return decoded;
};

module.exports = { getUserFromEvent };
