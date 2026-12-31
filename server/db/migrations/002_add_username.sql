ALTER TABLE users
  ADD COLUMN IF NOT EXISTS username VARCHAR(50);

WITH base AS (
  SELECT
    id,
    COALESCE(
      NULLIF(
        LEFT(
          REGEXP_REPLACE(LOWER(SPLIT_PART(email, '@', 1)), '[^a-z0-9._-]', '_', 'g'),
          40
        ),
        ''
      ),
      'user'
    ) AS raw_username,
    ROW_NUMBER() OVER (
      PARTITION BY COALESCE(
        NULLIF(
          LEFT(
            REGEXP_REPLACE(LOWER(SPLIT_PART(email, '@', 1)), '[^a-z0-9._-]', '_', 'g'),
            40
          ),
          ''
        ),
        'user'
      )
      ORDER BY created_at, id
    ) AS rn
  FROM users
  WHERE username IS NULL
),
computed AS (
  SELECT
    id,
    CASE
      WHEN rn = 1 THEN
        CASE WHEN LENGTH(raw_username) < 3 THEN RPAD(raw_username, 3, '0') ELSE raw_username END
      ELSE raw_username || '_' || rn::text
    END AS final_username
  FROM base
)
UPDATE users u
SET username = c.final_username,
    updated_at = NOW()
FROM computed c
WHERE u.id = c.id;

ALTER TABLE users
  ALTER COLUMN username SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_username_key'
  ) THEN
    ALTER TABLE users ADD CONSTRAINT users_username_key UNIQUE (username);
  END IF;
END
$$;
