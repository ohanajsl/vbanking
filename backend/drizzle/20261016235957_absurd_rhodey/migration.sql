CREATE TYPE "complaint_status" AS ENUM('pending', 'resolved', 'rejected', 'none');--> statement-breakpoint
CREATE TYPE "loan_request_status" AS ENUM('approved', 'rejected', 'pending', 'none');--> statement-breakpoint
CREATE TYPE "loan_status" AS ENUM('active', 'paid_off', 'overdue', 'cancelled', 'none');--> statement-breakpoint
CREATE TYPE "repayments_status" AS ENUM('none', 'no payment', 'paid', 'completed');--> statement-breakpoint
CREATE TYPE "role" AS ENUM('admin', 'user');--> statement-breakpoint
CREATE TABLE "user_role" (
	"role" "role" DEFAULT 'user'::"role" NOT NULL,
	"user_id" text PRIMARY KEY
);
--> statement-breakpoint
ALTER TABLE "user_role" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "complaints" (
	"complaint_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"message" text NOT NULL,
	"response" text,
	"user_id" text NOT NULL,
	"complaint_status" "complaint_status" DEFAULT 'none'::"complaint_status" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "complaints" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "loan_details" (
	"loan_id" uuid PRIMARY KEY,
	"loan_request_status" "loan_request_status" DEFAULT 'none'::"loan_request_status" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loan_details" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "loan_settings" (
	"rollover_rate" numeric(5,4) DEFAULT '0.1500' NOT NULL,
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid()
);
--> statement-breakpoint
ALTER TABLE "loan_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "loans" (
	"loan_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"loan_status" "loan_status" DEFAULT 'none'::"loan_status" NOT NULL,
	"principal" numeric(12,2) NOT NULL,
	"balance" numeric(12,2) NOT NULL,
	"loanSettings_Id" uuid NOT NULL,
	"applied_at" timestamp DEFAULT now() NOT NULL,
	"given_at" timestamp,
	"user_id" text NOT NULL,
	"rollover_rate" numeric(5,4) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "loans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "repayments" (
	"repaymentId" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"amount" numeric(12,2) NOT NULL,
	"loan_id" uuid NOT NULL,
	"paid_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"repayment_status" "repayments_status" DEFAULT 'none'::"repayments_status" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "repayments" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "savings" (
	"saving_id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"savings" numeric(12,2) DEFAULT '0.00' NOT NULL,
	"user_id" text NOT NULL UNIQUE
);
--> statement-breakpoint
ALTER TABLE "savings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "account" (
	"id" text PRIMARY KEY,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL UNIQUE,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "complaints_user_id_idx" ON "complaints" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_loan_per_user" ON "loans" ("user_id") WHERE "loan_status" not in ('paid_off', 'cancelled');--> statement-breakpoint
CREATE INDEX "loans_user_id_idx" ON "loans" ("user_id");--> statement-breakpoint
CREATE INDEX "repayments_loan_id_idx" ON "repayments" ("loan_id");--> statement-breakpoint
CREATE INDEX "account_userId_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "session_userId_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "user_role" ADD CONSTRAINT "user_role_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "complaints" ADD CONSTRAINT "complaints_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "loan_details" ADD CONSTRAINT "loan_details_loan_id_loans_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans"("loan_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "loans" ADD CONSTRAINT "loans_loanSettings_Id_loan_settings_id_fkey" FOREIGN KEY ("loanSettings_Id") REFERENCES "loan_settings"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "loans" ADD CONSTRAINT "loans_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "repayments" ADD CONSTRAINT "repayments_loan_id_loans_loan_id_fkey" FOREIGN KEY ("loan_id") REFERENCES "loans"("loan_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "savings" ADD CONSTRAINT "savings_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
CREATE POLICY "user_role_select_own" ON "user_role" AS PERMISSIVE FOR SELECT TO "authenticated" USING ("user_role"."user_id" = (select auth.jwt() ->> 'sub'));--> statement-breakpoint
CREATE POLICY "complaints_select_own_or_admin" ON "complaints" AS PERMISSIVE FOR SELECT TO "authenticated" USING ("complaints"."user_id" = (select auth.jwt() ->> 'sub') or exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "complaints_insert_own" ON "complaints" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("complaints"."user_id" = (select auth.jwt() ->> 'sub')
        and "complaints"."response" is null
        and "complaints"."complaint_status" in ('none', 'pending'));--> statement-breakpoint
CREATE POLICY "complaints_update_admin" ON "complaints" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)) WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "loan_details_select_all" ON "loan_details" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "loan_details_insert_own" ON "loan_details" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (
        exists (
          select 1 from loans
          where loans.loan_id = loan_details.loan_id
            and loans.user_id = (select auth.jwt() ->> 'sub')
        )
        and loan_details.loan_request_status in ('none', 'pending')
      );--> statement-breakpoint
CREATE POLICY "loan_details_update_admin" ON "loan_details" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)) WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "loan_settings_select_all" ON "loan_settings" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "loan_settings_insert_admin" ON "loan_settings" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "loan_settings_update_admin" ON "loan_settings" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)) WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "loans_select_all" ON "loans" AS PERMISSIVE FOR SELECT TO "authenticated" USING (true);--> statement-breakpoint
CREATE POLICY "loans_insert_own" ON "loans" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK ("loans"."user_id" = (select auth.jwt() ->> 'sub')
        and "loans"."loan_status" = 'none'
        and "loans"."given_at" is null);--> statement-breakpoint
CREATE POLICY "loans_update_admin" ON "loans" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)) WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "repayments_select_own_or_admin" ON "repayments" AS PERMISSIVE FOR SELECT TO "authenticated" USING (
        exists (
          select 1 from loans
          where loans.loan_id = repayments.loan_id
            and loans.user_id = (select auth.jwt() ->> 'sub')
        ) or exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)
      );--> statement-breakpoint
CREATE POLICY "repayments_insert_admin" ON "repayments" AS PERMISSIVE FOR INSERT TO "authenticated" WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "repayments_update_admin" ON "repayments" AS PERMISSIVE FOR UPDATE TO "authenticated" USING (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
)) WITH CHECK (exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));--> statement-breakpoint
CREATE POLICY "savings_select_own_or_admin" ON "savings" AS PERMISSIVE FOR SELECT TO "authenticated" USING ("savings"."user_id" = (select auth.jwt() ->> 'sub') or exists (
  select 1 from user_role
  where user_role.user_id = (select auth.jwt() ->> 'sub')
    and user_role.role = 'admin'
));