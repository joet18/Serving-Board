const { Pool } = require("pg");
require("dotenv").config();

const useSsl =
  process.env.DB_SSL === "true" ||
  (process.env.DB_SSL !== "false" && process.env.NODE_ENV === "production");
const rejectUnauthorized = process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false";

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ...(useSsl ? { ssl: { rejectUnauthorized } } : {}),
    })
  : new Pool({
      host: process.env.DB_HOST || "localhost",
      port: Number(process.env.DB_PORT) || 5432,
      user: process.env.DB_USER || "gpw",
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || "gpw_db",
      ...(useSsl ? { ssl: { rejectUnauthorized } } : {}),
    });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
