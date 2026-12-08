-- Custom SQL migration file, put your code below! --
CREATE POLICY "user_select_own" ON "user"
  FOR SELECT TO authenticated
  USING (id = (select auth.jwt() ->> 'sub'));
--> statement-breakpoint
ALTER TABLE "user"
  ALTER COLUMN "role" SET DEFAULT 'user',
  ALTER COLUMN "role" SET NOT NULL,
  ADD CONSTRAINT "user_role_valid" CHECK ("role" IN ('user', 'admin'));