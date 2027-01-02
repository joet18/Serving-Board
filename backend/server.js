require("dotenv").config();

if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error("FATAL: JWT_SECRET environment variable is required.");
  process.exit(1);
}

const express = require("express");
const cors = require("cors");
const fs = require("fs").promises;
const path = require("path");
const usersRouters = require("./Routers/usersRoutes");
const eventRouters = require("./Routers/eventrouters");
const db = require("./db/db");

const defaultEventsPath = path.join(__dirname, "data/default-events.json");
const CORS_ERROR_MESSAGE = "Origin not allowed by CORS.";

const app = express();
app.disable("x-powered-by");
const PORT = Number(process.env.PORT) || 1324;

function parseAllowedOrigins() {
  const configured = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);

  if (process.env.NODE_ENV !== "production") {
    configured.push("http://localhost:3000", "http://127.0.0.1:3000");
  }

  return new Set(configured);
}

function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map();
  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (now >= entry.resetAt) {
        hits.delete(key);
      }
    }
  }, windowMs);
  cleanup.unref();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    let entry = hits.get(key);
    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ mssg: message, error: message });
    }
    return next();
  };
}

const allowedOrigins = parseAllowedOrigins();
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many authentication attempts. Please try again later.",
});
const writeRateLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: "Too many write requests. Please slow down and try again.",
});

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests, curl, and health checks without Origin.
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(CORS_ERROR_MESSAGE));
    },
  }),
);
app.use(express.json());

app.get("/health", async (_req, res) => {
  try {
    await db.query("SELECT 1");
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Health check failed:", err.message);
    return res.status(500).json({ ok: false });
  }
});

app.post("/api/users/login", authRateLimiter);
app.post("/api/users", authRateLimiter);
app.use("/api", (req, res, next) => {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    return next();
  }
  return writeRateLimiter(req, res, next);
});

app.use("/api/users", usersRouters);
app.use("/api/events", eventRouters);

app.use((err, _req, res, _next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON payload." });
  }
  if (err && err.message === CORS_ERROR_MESSAGE) {
    return res.status(403).json({ error: CORS_ERROR_MESSAGE });
  }
  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

async function seedEvents() {
  try {
    const countRes = await db.query("SELECT COUNT(*)::int AS count FROM events");
    if (countRes.rows[0].count > 0) return;

    const raw = await fs.readFile(defaultEventsPath, "utf8");
    const defaults = JSON.parse(raw);

    for (const ev of defaults) {
      await db.query(
        `INSERT INTO events (creator_id, is_seeded, category, title, description, event_date, spots_filled, spots_total, created_by)
         VALUES (NULL, TRUE, $1, $2, $3, $4, 0, $5, NULL)`,
        [ev.category, ev.title, ev.description || "", ev.date, ev.capacity],
      );
    }
    console.log("Default events seeded");
  } catch (err) {
    console.error("Seed check skipped:", err.message);
  }
}

let server;

seedEvents().then(() => {
  server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`listening on Port ${PORT}`);
  });
});

function shutdown(signal) {
  console.log(`Received ${signal}, shutting down gracefully...`);
  if (server) {
    server.close(() => {
      db.pool
        .end()
        .catch(() => {})
        .finally(() => process.exit(0));
    });
  } else {
    db.pool
      .end()
      .catch(() => {})
      .finally(() => process.exit(0));
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
