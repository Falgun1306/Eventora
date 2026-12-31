ALTER TABLE organizer_profiles
  ADD COLUMN IF NOT EXISTS organizer_name VARCHAR(150);

UPDATE organizer_profiles op
SET organizer_name = u.name
FROM users u
WHERE u.id = op.user_id
  AND op.organizer_name IS NULL;
