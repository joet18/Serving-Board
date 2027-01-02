require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fs = require("fs").promises;
const path = require("path");
const usersRouters = require("./Routers/usersRoutes");
const eventRouters = require("./Routers/eventrouters");
const db = require("./db/db");

const defaultEventsPath = path.join(__dirname, "data/default-events.json");

const app = express();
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

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests, curl, and health checks without Origin.
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (allowedOrigins.has(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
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

app.use("/api/users", usersRouters);
app.use("/api/events", eventRouters);

app.use((err, _req, res, _next) => {
  if (err && typeof err.message === "string" && err.message.startsWith("Origin not allowed by CORS:")) {
    return res.status(403).json({ error: err.message });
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
