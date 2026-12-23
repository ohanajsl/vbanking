CREATE TABLE "loan_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"applied_at" timestamp DEFAULT now(),
	"userId" text NOT NULL,
	"amount" numeric(12,2) DEFAULT '0.00' NOT NULL,
	"loan_request_status" "loan_request_status" DEFAULT 'no active request'::"loan_request_status" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loan_requests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP POLICY "loan_details_select_all" ON "loan_details";--> statement-breakpoint
DROP POLICY "loan_details_insert_own" ON "loan_details";--> statement-breakpoint
DROP POLICY "loan_details_update_admin" ON "loan_details";--> statement-breakpoint
DROP TABLE "loan_details";--> statement-breakpoint
ALTER TABLE "loans" ADD COLUMN "due_date" timestamp;--> statement-breakpoint
ALTER TABLE "loans" ADD COLUMN "rollover_periods_applied" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "loans" ADD COLUMN "last_rollover_at" timestamp;--> statement-breakpoint
ALTER TABLE "savings" ADD COLUMN "createdAt" date DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "savings" ADD COLUMN "payout" numeric(12,2) DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "complaint_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "complaint_status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "complaint_status";--> statement-breakpoint
CREATE TYPE "complaint_status" AS ENUM('pending', 'resolved', 'rejected', 'no active complaint');--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "complaint_status" SET DATA TYPE "complaint_status" USING "complaint_status"::"complaint_status";--> statement-breakpoint
ALTER TABLE "complaints" ALTER COLUMN "complaint_status" SET DEFAULT 'no active complaint'::"complaint_status";--> statement-breakpoint
DROP TYPE "loan_request_status";--> statement-breakpoint
CREATE TYPE "loan_request_status" AS ENUM('approved', 'rejected', 'pending', 'no active request', 'cancelled');--> statement-breakpoint
ALTER TABLE "loans" ALTER COLUMN "loan_status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "loans" ALTER COLUMN "loan_status" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "loan_status";--> statement-breakpoint
CREATE TYPE "loan_status" AS ENUM('active', 'paid_off', 'overdue', 'no active loan', 'defaulted');--> statement-breakpoint
ALTER TABLE "loans" ALTER COLUMN "loan_status" SET DATA TYPE "loan_status" USING "loan_status"::"loan_status";--> statement-breakpoint
ALTER TABLE "loans" ALTER COLUMN "loan_status" SET DEFAULT 'no active loan'::"loan_status";--> statement-breakpoint
ALTER TABLE "loans" DROP COLUMN "applied_at";--> statement-breakpoint
DROP INDEX "one_loan_per_user";--> statement-breakpoint
CREATE UNIQUE INDEX "one_loan_per_user" ON "loans" ("user_id") WHERE "loan_status" in ('active', 'defaulted', 'overdue');--> statement-breakpoint
CREATE UNIQUE INDEX "one_complaint_per_user" ON "complaints" ("user_id") WHERE "complaint_status" = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "one_loan_request_per_user" ON "loan_requests" ("userId") WHERE "loan_request_status" = 'pending';--> statement-breakpoint
ALTER TABLE "loan_requests" ADD CONSTRAINT "loan_requests_userId_user_id_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
CREATE POLICY "loan_requests_select_all" ON "loan_requests" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "loan_requests_insert_own" ON "loan_requests" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("loan_requests"."userId" = (select auth.jwt() ->> 'sub')
        and "loan_requests"."loan_request_status" = 'pending');--> statement-breakpoint
CREATE POLICY "loan_requests_cancel_own" ON "loan_requests" AS PERMISSIVE FOR UPDATE TO "authenticated" USING ("loan_requests"."userId" = (select auth.jwt() ->> 'sub') and "loan_requests"."loan_request_status" = 'pending') WITH CHECK ("loan_requests"."userId" = (select auth.jwt() ->> 'sub') and "loan_requests"."loan_request_status" = 'cancelled');--> statement-breakpoint
CREATE POLICY "loan_requests_update_admin" ON "loan_requests" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "complaints_insert_own" ON "complaints" TO "authenticated" WITH CHECK ("complaints"."user_id" = (select auth.jwt() ->> 'sub')
        and "complaints"."response" is null
        and "complaints"."complaint_status" in ('no active complaint', 'pending'));--> statement-breakpoint
ALTER POLICY "loans_insert_own" ON "loans" TO "authenticated" WITH CHECK ("loans"."user_id" = (select auth.jwt() ->> 'sub')
        and "loans"."loan_status" = 'no active loan'
        and "loans"."given_at" is null);