ALTER TABLE events
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_events_featured_published
  ON events (start_time)
  WHERE is_featured = TRUE AND status = 'PUBLISHED';

CREATE INDEX IF NOT EXISTS idx_venues_city
  ON venues (city);
