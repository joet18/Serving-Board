const jwt = require("jsonwebtoken");
const db = require("../db/db");
require("dotenv").config();

const MAX_INT4 = 2147483647;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const JWT_ERROR_NAMES = new Set([
  "JsonWebTokenError",
  "TokenExpiredError",
  "NotBeforeError",
]);

function parsePositiveInt4(value) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value >= 1 && value <= MAX_INT4
      ? value
      : null;
  }
  if (typeof value !== "string" || !POSITIVE_INT_PATTERN.test(value)) {
    return null;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 && parsed <= MAX_INT4
    ? parsed
    : null;
}

async function resolveUserFromToken(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
  });
  if (!decoded || typeof decoded !== "object") {
    return null;
  }

  if (decoded.id !== undefined) {
    const userId = parsePositiveInt4(decoded.id);
    if (!userId) {
      return null;
    }
    const result = await db.query(
      "SELECT id, username FROM users WHERE id = $1",
      [userId],
    );
    if (result.rows.length === 0) {
      return null;
    }
    return { id: result.rows[0].id, username: result.rows[0].username };
  }

  // Support legacy tokens that only carry { username }.
  if (typeof decoded.username === "string" && decoded.username.trim()) {
    const result = await db.query(
      "SELECT id, username FROM users WHERE username = $1",
      [decoded.username.trim()],
    );
    if (result.rows.length > 0) {
      return { id: result.rows[0].id, username: result.rows[0].username };
    }
  }

  return null;
}

const requireAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ mssg: "No token provided", error: "No token provided" });
  }
  try {
    const user = await resolveUserFromToken(authHeader);
    if (!user) {
      return res.status(401).json({ mssg: "Invalid or expired token", error: "Invalid or expired token" });
    }
    req.user = user;
    return next();
  } catch (err) {
    if (err && JWT_ERROR_NAMES.has(err.name)) {
      return res.status(401).json({ mssg: "Invalid or expired token", error: "Invalid or expired token" });
    }
    console.error("Auth verification error:", err);
    return res.status(500).json({ mssg: "Internal server error.", error: "Internal server error." });
  }
};

const optionalAuth = async (req, _res, next) => {
  req.user = null;
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next();
  }
  try {
    req.user = await resolveUserFromToken(authHeader);
  } catch {
    req.user = null;
  }
  return next();
};

module.exports = requireAuth;
module.exports.requireAuth = requireAuth;
module.exports.optionalAuth = optionalAuth;
