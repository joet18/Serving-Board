const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  findUserById,
  createUser,
  findUserByUsername,
  updateUserPassword,
  deleteUserById,
} = require("../data/users");
const requireAuth = require("../middleware/requireAuth");
require("dotenv").config();

function isAuthorizedUser(reqUser, paramId) {
  return reqUser.username === paramId || String(reqUser.id) === paramId;
}

function getSafeBody(req) {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body)
    ? req.body
    : {};
}

// routes
router.get("/", requireAuth, async (req, res) => {
  try {
    const safeUser = await findUserById(req.user.id);
    if (!safeUser) {
      return res
        .status(401)
        .json({ mssg: "Invalid or expired token", error: "Invalid or expired token" });
    }
    return res.json([safeUser]);
  } catch (err) {
    console.error("GET /api/users error:", err);
    return res.status(500).json({ mssg: "Internal server error." });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = getSafeBody(req);
    const rawUsername = body.username;
    const password = body.password;

    if (typeof rawUsername !== "string" || typeof password !== "string") {
      return res.status(400).json({ mssg: "Username and password must be strings" });
    }

    const username = rawUsername.trim();
    if (username.length < 1 || username.length > 100) {
      return res
        .status(400)
        .json({ mssg: "Username must be between 1 and 100 characters" });
    }

    const passwordBytes = Buffer.byteLength(password, "utf8");
    if (passwordBytes < 6 || passwordBytes > 72) {
      return res
        .status(400)
        .json({ mssg: "Password must be between 6 and 72 bytes (UTF-8)" });
    }

    const existingUsr = await findUserByUsername(username);
    if (existingUsr) {
      return res.status(400).json({ mssg: "username already taken" });
    }

    const hashpassword = await bcrypt.hash(password, 10);
    const created = await createUser(username, hashpassword);
    return res.status(201).json({
      mssg: "Account created successfully",
      user: { id: created.id, username: created.username },
    });
  } catch (err) {
    if (err?.code === "23505") {
      return res.status(400).json({ mssg: "username already taken" });
    }
    console.error("POST /api/users error:", err);
    return res.status(500).json({ mssg: "Internal server error." });
  }
});

router.post("/login", async (req, res) => {
  try {
    const body = getSafeBody(req);
    const rawUsername = body.username;
    const password = body.password;

    if (typeof rawUsername !== "string" || typeof password !== "string") {
      return res.status(400).json({ mssg: "Username and password must be strings" });
    }

    const username = rawUsername.trim();
    if (!username || !password) {
      return res.status(400).json({ mssg: "Username and password are required" });
    }

    const existingUsr = await findUserByUsername(username);
    if (!existingUsr) {
      return res
        .status(400)
        .json({ mssg: "User not found or wrong credentials" });
    }

    const passwordValidation = await bcrypt.compare(
      password,
      existingUsr.password_hash,
    );

    if (!passwordValidation) {
      return res
        .status(400)
        .json({ mssg: "User not found or wrong credentials" });
    }

    const token = jwt.sign(
      { id: existingUsr.id, username: existingUsr.username },
      process.env.JWT_SECRET,
      { algorithm: "HS256", expiresIn: "1h" },
    );
    return res
      .status(200)
      .json({ mssg: `Login Successful ${existingUsr.username}`, token });
  } catch (err) {
    console.error("POST /api/users/login error:", err);
    return res.status(500).json({ mssg: "Internal server error." });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  return res.status(200).json({
    mssg: `Hello ${req.user.username}`,
    id: req.user.id,
    username: req.user.username,
  });
});

router.patch("/:id", requireAuth, async (req, res) => {
  try {
    if (!isAuthorizedUser(req.user, req.params.id)) {
      return res
        .status(403)
        .json({ mssg: "You are not authorized to edit this user" });
    }

    const body = getSafeBody(req);
    const password = body.password;
    if (typeof password !== "string") {
      return res.status(400).json({ mssg: "Password must be a string" });
    }
    const passwordBytes = Buffer.byteLength(password, "utf8");
    if (passwordBytes < 6 || passwordBytes > 72) {
      return res
        .status(400)
        .json({ mssg: "Password must be between 6 and 72 bytes (UTF-8)" });
    }

    const hashpassword = await bcrypt.hash(password, 10);
    const updated = await updateUserPassword(req.user.id, hashpassword);
    if (!updated) {
      return res.status(404).json({ mssg: "User not found" });
    }

    return res.json({
      mssg: "edited",
      id: updated.id,
      username: updated.username,
    });
  } catch (err) {
    console.error("PATCH /api/users/:id error:", err);
    return res.status(500).json({ mssg: "Internal server error." });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    if (!isAuthorizedUser(req.user, req.params.id)) {
      return res
        .status(403)
        .json({ mssg: "You are not authorized to delete this user" });
    }

    const deleted = await deleteUserById(req.user.id);
    if (!deleted) {
      return res.status(404).json({ mssg: "User not found" });
    }

    return res.json({
      mssg: "deleted",
      id: deleted.id,
      username: deleted.username,
    });
  } catch (err) {
    console.error("DELETE /api/users/:id error:", err);
    return res.status(500).json({ mssg: "Internal server error." });
  }
});

module.exports = router;
