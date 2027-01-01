DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'event_approval_status') THEN
    CREATE TYPE event_approval_status AS ENUM (
      'NOT_SUBMITTED',
      'PENDING',
      'APPROVED',
      'REJECTED'
    );
  END IF;
END
$$;

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS approval_status event_approval_status NOT NULL DEFAULT 'NOT_SUBMITTED',
  ADD COLUMN IF NOT EXISTS submitted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- Backfill already-published/completed events as approved
UPDATE events
SET approval_status = 'APPROVED',
    published_at = COALESCE(published_at, created_at)
WHERE status IN ('PUBLISHED', 'COMPLETED')
  AND approval_status = 'NOT_SUBMITTED';

CREATE INDEX IF NOT EXISTS idx_events_approval_queue
  ON events (approval_status, submitted_at);
