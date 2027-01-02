const { pool } = require("../db/db");
const db = require("../db/db");

const ALLOWED_SCOPES = new Set(["board", "mine", "enrolled"]);

const DEFAULT_CATEGORIES = [
  "Worship",
  "Outreach",
  "Media",
  "Cleaning",
  "Kids",
  "Coordinators",
  "Sound",
  "Admin",
];

const ALLOWED_CATEGORIES = new Map(
  DEFAULT_CATEGORIES.map((category) => [category.toLowerCase(), category]),
);

const CUSTOM_CATEGORY_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9\s&/-]{0,31}$/;

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function normalizeCategoryInput(value) {
  if (typeof value !== "string") return null;
  const collapsed = value.trim().replace(/\s+/g, " ");
  if (!collapsed || collapsed.length > 32) return null;
  const canonicalDefault = ALLOWED_CATEGORIES.get(collapsed.toLowerCase());
  if (canonicalDefault) return canonicalDefault;
  if (!CUSTOM_CATEGORY_PATTERN.test(collapsed)) return null;
  return collapsed;
}

async function listCategories() {
  const result = await db.query(
    "SELECT DISTINCT TRIM(category) AS category FROM events WHERE category IS NOT NULL AND TRIM(category) <> ''",
  );
  const seen = new Set(DEFAULT_CATEGORIES.map((category) => category.toLowerCase()));
  const customCategories = [];

  for (const row of result.rows) {
    const raw = typeof row.category === "string" ? row.category.trim().replace(/\s+/g, " ") : "";
    if (!raw) continue;
    const lower = raw.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    customCategories.push(raw);
  }

  customCategories.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  return [...DEFAULT_CATEGORIES, ...customCategories];
}

const MAX_INT4 = 2147483647;
const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const MAX_TITLE_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 2000;

function parsePositiveInt(value) {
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

function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, "\\$&");
}

function isValidIsoDate(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    !Number.isNaN(d.getTime()) &&
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}

const EVENT_SELECT_COLS = `
  e.id,
  e.creator_id,
  e.is_seeded,
  e.category,
  e.title,
  e.description,
  TO_CHAR(e.event_date, 'YYYY-MM-DD') AS event_date,
  e.spots_filled,
  e.spots_total,
  e.created_by,
  e.created_at
`;

async function listEvents({ scope = "board", category = "", q = "", userId = null } = {}) {
  const normalizedScope = String(scope).trim().toLowerCase() || "board";
  if (!ALLOWED_SCOPES.has(normalizedScope)) {
    throw httpError(400, "Invalid scope. Use board, mine, or enrolled.");
  }

  if ((normalizedScope === "mine" || normalizedScope === "enrolled") && !userId) {
    throw httpError(401, "Authentication required.");
  }

  const params = [userId];
  const where = [];
  let joinClause = "";

  if (normalizedScope === "mine") {
    params.push(userId);
    where.push(`e.creator_id = $${params.length}`);
  } else if (normalizedScope === "enrolled") {
    params.push(userId);
    joinClause = `INNER JOIN event_registrations er_filter ON er_filter.event_id = e.id AND er_filter.user_id = $${params.length}`;
  } else {
    where.push("(e.is_seeded = TRUE OR e.creator_id IS NOT NULL)");
  }

  const trimmedCategory = typeof category === "string" ? category.trim() : "";
  if (trimmedCategory && trimmedCategory.toLowerCase() !== "all") {
    params.push(trimmedCategory);
    where.push(`LOWER(e.category) = LOWER($${params.length})`);
  }

  const trimmedQuery = typeof q === "string" ? q.trim() : "";
  if (trimmedQuery) {
    params.push(`%${escapeLikePattern(trimmedQuery)}%`);
    const p = `$${params.length}`;
    where.push(
      `(e.title ILIKE ${p} ESCAPE '\\' OR COALESCE(e.description, '') ILIKE ${p} ESCAPE '\\' OR e.category ILIKE ${p} ESCAPE '\\')`,
    );
  }

  const sql = `
    SELECT
      ${EVENT_SELECT_COLS},
      CASE
        WHEN $1::integer IS NULL THEN FALSE
        ELSE EXISTS (
          SELECT 1
          FROM event_registrations er
          WHERE er.event_id = e.id AND er.user_id = $1::integer
        )
      END AS is_enrolled
    FROM events e
    ${joinClause}
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY e.created_at DESC, e.id DESC
  `;

  const result = await db.query(sql, params);
  return result.rows;
}

async function loadEventData(userId = null) {
  return listEvents({ scope: "board", userId });
}

async function createEventData({
  title,
  date,
  category,
  spotsTotal,
  description = "",
  creatorId,
  createdBy,
}) {
  const cleanTitle = typeof title === "string" ? title.trim() : "";
  const cleanDescription = typeof description === "string" ? description.trim() : "";
  const cleanDate = typeof date === "string" ? date.trim() : "";
  const cleanCategory = normalizeCategoryInput(category);
  const parsedSpotsTotal =
    typeof spotsTotal === "string"
      ? parsePositiveInt(spotsTotal.trim())
      : typeof spotsTotal === "number"
        ? parsePositiveInt(spotsTotal)
        : null;

  if (!cleanTitle) {
    throw httpError(400, "Event title is required.");
  }
  if (cleanTitle.length > MAX_TITLE_LENGTH) {
    throw httpError(400, `Event title must be ${MAX_TITLE_LENGTH} characters or fewer.`);
  }
  if (cleanDescription.length > MAX_DESCRIPTION_LENGTH) {
    throw httpError(400, `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
  }
  if (!cleanCategory) {
    throw httpError(
      400,
      "Category must be 1-32 characters, start with a letter or number, and contain only letters, numbers, spaces, &, /, or -.",
    );
  }
  if (!isValidIsoDate(cleanDate)) {
    throw httpError(400, "A valid date (YYYY-MM-DD) is required.");
  }
  if (!parsedSpotsTotal || parsedSpotsTotal > 500) {
    throw httpError(400, "Total spots must be an integer between 1 and 500.");
  }

  const result = await db.query(
    `INSERT INTO events (creator_id, is_seeded, category, title, description, event_date, spots_filled, spots_total, created_by)
     VALUES ($1, FALSE, $2, $3, $4, $5, 0, $6, $7)
     RETURNING
       id,
       creator_id,
       is_seeded,
       category,
       title,
       description,
       TO_CHAR(event_date, 'YYYY-MM-DD') AS event_date,
       spots_filled,
       spots_total,
       created_by,
       created_at,
       FALSE AS is_enrolled`,
    [creatorId, cleanCategory, cleanTitle, cleanDescription, cleanDate, parsedSpotsTotal, createdBy],
  );
  return result.rows[0];
}

async function enrollInEvent(userId, username, rawEventId) {
  const eventId = parsePositiveInt(rawEventId);
  if (!eventId) {
    throw httpError(400, "Invalid event id.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const eventRes = await client.query(
      "SELECT id, spots_filled, spots_total FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );
    if (eventRes.rows.length === 0) {
      throw httpError(404, "Event not found.");
    }

    const event = eventRes.rows[0];
    const existing = await client.query(
      "SELECT 1 FROM event_registrations WHERE user_id = $1 AND event_id = $2",
      [userId, eventId],
    );
    if (existing.rows.length > 0) {
      throw httpError(409, "You are already enrolled in this event.");
    }
    if (event.spots_filled >= event.spots_total) {
      throw httpError(409, "This event is already full.");
    }

    await client.query(
      "INSERT INTO event_registrations (user_id, event_id, username) VALUES ($1, $2, $3)",
      [userId, eventId, username],
    );
    const updated = await client.query(
      "UPDATE events SET spots_filled = spots_filled + 1 WHERE id = $1 RETURNING id, spots_filled, spots_total",
      [eventId],
    );

    await client.query("COMMIT");
    return {
      eventId: updated.rows[0].id,
      spotsFilled: updated.rows[0].spots_filled,
      spotsTotal: updated.rows[0].spots_total,
      isEnrolled: true,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      throw httpError(409, "You are already enrolled in this event.");
    }
    throw err;
  } finally {
    client.release();
  }
}

async function unenrollFromEvent(userId, rawEventId) {
  const eventId = parsePositiveInt(rawEventId);
  if (!eventId) {
    throw httpError(400, "Invalid event id.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const eventRes = await client.query(
      "SELECT id, spots_filled, spots_total FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );
    if (eventRes.rows.length === 0) {
      throw httpError(404, "Event not found.");
    }

    const del = await client.query(
      "DELETE FROM event_registrations WHERE user_id = $1 AND event_id = $2 RETURNING 1",
      [userId, eventId],
    );
    if (del.rowCount === 0) {
      throw httpError(404, "Enrollment not found.");
    }

    const updated = await client.query(
      "UPDATE events SET spots_filled = GREATEST(spots_filled - 1, 0) WHERE id = $1 RETURNING id, spots_filled, spots_total",
      [eventId],
    );

    await client.query("COMMIT");
    return {
      eventId: updated.rows[0].id,
      spotsFilled: updated.rows[0].spots_filled,
      spotsTotal: updated.rows[0].spots_total,
      isEnrolled: false,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function toggleEnrollment(userId, username, rawEventId) {
  const eventId = parsePositiveInt(rawEventId);
  if (!eventId) {
    throw httpError(400, "Invalid event id.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const eventRes = await client.query(
      "SELECT id, spots_filled, spots_total FROM events WHERE id = $1 FOR UPDATE",
      [eventId],
    );
    if (eventRes.rows.length === 0) {
      throw httpError(404, "Event not found.");
    }

    const event = eventRes.rows[0];
    const existing = await client.query(
      "SELECT 1 FROM event_registrations WHERE user_id = $1 AND event_id = $2",
      [userId, eventId],
    );

    let updated;
    let isEnrolled;

    if (existing.rows.length > 0) {
      await client.query(
        "DELETE FROM event_registrations WHERE user_id = $1 AND event_id = $2",
        [userId, eventId],
      );
      updated = await client.query(
        "UPDATE events SET spots_filled = GREATEST(spots_filled - 1, 0) WHERE id = $1 RETURNING id, spots_filled, spots_total",
        [eventId],
      );
      isEnrolled = false;
    } else {
      if (event.spots_filled >= event.spots_total) {
        throw httpError(409, "This event is already full.");
      }
      await client.query(
        "INSERT INTO event_registrations (user_id, event_id, username) VALUES ($1, $2, $3)",
        [userId, eventId, username],
      );
      updated = await client.query(
        "UPDATE events SET spots_filled = spots_filled + 1 WHERE id = $1 RETURNING id, spots_filled, spots_total",
        [eventId],
      );
      isEnrolled = true;
    }

    await client.query("COMMIT");
    return {
      eventId: updated.rows[0].id,
      spotsFilled: updated.rows[0].spots_filled,
      spotsTotal: updated.rows[0].spots_total,
      isEnrolled,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.code === "23505") {
      throw httpError(409, "You are already enrolled in this event.");
    }
    throw err;
  } finally {
    client.release();
  }
}

async function getEnrolledEventsFromServer(userId) {
  return listEvents({ scope: "enrolled", userId });
}

async function deleteEventData(rawEventId, userId) {
  const eventId = parsePositiveInt(rawEventId);
  if (!eventId) {
    throw httpError(400, "Invalid event id.");
  }

  const result = await db.query(
    "DELETE FROM events WHERE id = $1 AND creator_id = $2 RETURNING id",
    [eventId, userId],
  );
  if (result.rows.length === 0) {
    const check = await db.query("SELECT creator_id FROM events WHERE id = $1", [eventId]);
    if (check.rows.length === 0) {
      throw httpError(404, "Event not found.");
    }
    throw httpError(403, "You are not authorized to delete this event.");
  }
  return result.rows[0];
}

module.exports = {
  listCategories,
  listEvents,
  loadEventData,
  createEventData,
  enrollInEvent,
  unenrollFromEvent,
  toggleEnrollment,
  getEnrolledEventsFromServer,
  deleteEventData,
};
