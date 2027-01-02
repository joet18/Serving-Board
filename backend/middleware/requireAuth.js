const jwt = require("jsonwebtoken");
const db = require("../db/db");
require("dotenv").config();

async function resolveUserFromToken(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    return null;
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded.id && decoded.username) {
    return { id: Number(decoded.id), username: decoded.username };
  }

  // Support legacy tokens that only carry { username }.
  if (decoded.username) {
    const result = await db.query(
      "SELECT id, username FROM users WHERE username = $1",
      [decoded.username],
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
  } catch {
    return res.status(401).json({ mssg: "Invalid or expired token", error: "Invalid or expired token" });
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
