const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {
  loadUserData,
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

// routes
router.get("/", requireAuth, async (_req, res) => {
  try {
    const userData = await loadUserData();
    return res.json(userData);
  } catch (err) {
    console.error("GET /api/users error:", err);
    return res.status(500).json({ mssg: "Failed to load users" });
  }
});

router.post("/", async (req, res) => {
  try {
    const rawUsername = req.body?.username;
    const password = req.body?.password;
    const username = typeof rawUsername === "string" ? rawUsername.trim() : "";

    if (!username) {
      return res.status(400).json({ mssg: "Username is required" });
    }
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ mssg: "Password must be at least 6 characters" });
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
    return res.status(500).json({ mssg: "Failed to create account" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const rawUsername = req.body?.username;
    const password = req.body?.password;
    const username = typeof rawUsername === "string" ? rawUsername.trim() : "";

    if (!username || typeof password !== "string" || !password) {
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
      { expiresIn: "1h" },
    );
    return res
      .status(200)
      .json({ mssg: `Login Successful ${existingUsr.username}`, token });
  } catch (err) {
    console.error("POST /api/users/login error:", err);
    return res.status(500).json({ mssg: "Failed to sign in" });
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

    const password = req.body?.password;
    if (typeof password !== "string" || password.length < 6) {
      return res
        .status(400)
        .json({ mssg: "Password must be at least 6 characters" });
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
    return res.status(500).json({ mssg: "Failed to update user" });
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
    return res.status(500).json({ mssg: "Failed to delete user" });
  }
});

module.exports = router;
