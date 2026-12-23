ALTER TABLE "loans"
  ADD COLUMN IF NOT EXISTS "rollover_periods_applied" integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS "last_rollover_at" timestamp;

UPDATE "loans"
SET "due_date" = "given_at" + INTERVAL '11 months'
WHERE "given_at" IS NOT NULL;
