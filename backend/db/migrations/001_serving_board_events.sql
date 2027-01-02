-- Run as table owner (postgres):
--   sudo -u postgres psql -d gpw_db -f db/migrations/001_serving_board_events.sql

BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'events' AND column_name = 'date'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'events' AND column_name = 'event_date'
  ) THEN
    ALTER TABLE events RENAME COLUMN date TO event_date;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'events' AND column_name = 'capacity'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'events' AND column_name = 'spots_total'
  ) THEN
    ALTER TABLE events RENAME COLUMN capacity TO spots_total;
  END IF;
END $$;

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS creator_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS is_seeded BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS spots_filled INTEGER NOT NULL DEFAULT 0;

UPDATE events e
SET creator_id = u.id
FROM users u
WHERE e.creator_id IS NULL AND e.created_by = u.username;

UPDATE events
SET is_seeded = TRUE
WHERE created_by = 'admin';

UPDATE events SET description = '' WHERE description IS NULL;
ALTER TABLE events ALTER COLUMN description SET DEFAULT '';
ALTER TABLE events ALTER COLUMN description SET NOT NULL;

UPDATE events e
SET spots_filled = COALESCE(r.cnt, 0)
FROM (
  SELECT event_id, COUNT(*)::int AS cnt
  FROM event_registrations
  GROUP BY event_id
) r
WHERE e.id = r.event_id;

UPDATE events e
SET spots_filled = 0
WHERE NOT EXISTS (SELECT 1 FROM event_registrations r WHERE r.event_id = e.id);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public' AND table_name = 'events' AND constraint_name = 'events_spots_filled_nonneg'
  ) THEN
    ALTER TABLE events ADD CONSTRAINT events_spots_filled_nonneg CHECK (spots_filled >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public' AND table_name = 'events' AND constraint_name = 'events_spots_total_pos'
  ) THEN
    ALTER TABLE events ADD CONSTRAINT events_spots_total_pos CHECK (spots_total >= 1);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public' AND table_name = 'events' AND constraint_name = 'events_spots_within_capacity'
  ) THEN
    ALTER TABLE events ADD CONSTRAINT events_spots_within_capacity CHECK (spots_filled <= spots_total);
  END IF;
END $$;

ALTER TABLE event_registrations ALTER COLUMN user_id DROP DEFAULT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_schema = 'public' AND table_name = 'event_registrations' AND constraint_name = 'event_registrations_user_id_fkey'
  ) THEN
    ALTER TABLE event_registrations
      ADD CONSTRAINT event_registrations_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
END $$;

ALTER TABLE event_registrations ALTER COLUMN username DROP NOT NULL;

-- Optional: grant ownership to app role `gpw` if you want backend migrations to run as `gpw`
-- ALTER TABLE events OWNER TO gpw;
-- ALTER TABLE event_registrations OWNER TO gpw;

COMMIT;
