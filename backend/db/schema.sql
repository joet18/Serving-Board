-- Serving Board PostgreSQL schema (gpw_db)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  creator_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  is_seeded BOOLEAN NOT NULL DEFAULT FALSE,
  category VARCHAR(50) NOT NULL DEFAULT 'Outreach',
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  event_date DATE NOT NULL,
  spots_filled INTEGER NOT NULL DEFAULT 0 CHECK (spots_filled >= 0),
  spots_total INTEGER NOT NULL CHECK (spots_total >= 1),
  created_by VARCHAR(100) REFERENCES users(username) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT events_spots_within_capacity CHECK (spots_filled <= spots_total)
);

CREATE TABLE IF NOT EXISTS event_registrations (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  username VARCHAR(100) REFERENCES users(username) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, event_id),
  CONSTRAINT unique_event_user UNIQUE (event_id, username)
);
