
const db = require("../db/db");

async function loadUserData() {
  const result = await db.query(
    "SELECT id, username, email, created_at FROM users ORDER BY id",
  );
  return result.rows;
}

async function findUserById(id) {
  const result = await db.query(
    "SELECT id, username, email, created_at FROM users WHERE id = $1",
    [id],
  );
  return result.rows.length > 0 ? result.rows[0] : null;
}

async function createUser(username, passwordHash) {
  const result = await db.query(
    "INSERT INTO users(username, password_hash) VALUES($1, $2) RETURNING id, username, email, created_at",
    [username, passwordHash],
  );
  return result.rows[0];
}

async function findUserByUsername(username) {
  const result = await db.query("SELECT * FROM users WHERE username = $1", [
    username,
  ]);
  return result.rows.length > 0 ? result.rows[0] : null;
}

async function updateUserPassword(id, passwordHash) {
  const result = await db.query(
    "UPDATE users SET password_hash = $1 WHERE id = $2 RETURNING id, username, email, created_at",
    [passwordHash, id],
  );
  return result.rows[0] ?? null;
}

async function deleteUserById(id) {
  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");
    // Lock affected events in deterministic id order to avoid count drift and deadlocks.
    await client.query(
      `SELECT e.id
       FROM events e
       WHERE EXISTS (
         SELECT 1
         FROM event_registrations er
         WHERE er.event_id = e.id AND er.user_id = $1
       )
       ORDER BY e.id
       FOR UPDATE`,
      [id],
    );
    await client.query(
      `UPDATE events e
       SET spots_filled = GREATEST(e.spots_filled - 1, 0)
       FROM event_registrations er
       WHERE er.event_id = e.id AND er.user_id = $1`,
      [id],
    );
    const result = await client.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, username",
      [id],
    );
    await client.query("COMMIT");
    return result.rows[0] ?? null;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

module.exports = {
  loadUserData,
  findUserById,
  createUser,
  findUserByUsername,
  updateUserPassword,
  deleteUserById,
};