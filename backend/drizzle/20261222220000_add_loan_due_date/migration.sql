ALTER TABLE "loans"
ADD COLUMN IF NOT EXISTS "due_date" timestamp;
