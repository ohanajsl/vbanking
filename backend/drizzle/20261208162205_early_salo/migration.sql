DROP POLICY "user_role_select_own" ON "user_role";--> statement-breakpoint
ALTER POLICY "complaints_select_own_or_admin" ON "complaints" TO "authenticated" USING ("complaints"."user_id" = (select auth.jwt() ->> 'sub') or exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "complaints_update_admin" ON "complaints" TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "loan_details_update_admin" ON "loan_details" TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "loan_settings_insert_admin" ON "loan_settings" TO "authenticated" WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "loan_settings_update_admin" ON "loan_settings" TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "loans_update_admin" ON "loans" TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "repayments_select_own_or_admin" ON "repayments" TO "authenticated" USING (
        exists (
          select 1 from loans
          where loans.loan_id = repayments.loan_id
            and loans.user_id = (select auth.jwt() ->> 'sub')
        ) or exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)
      );--> statement-breakpoint
ALTER POLICY "repayments_insert_admin" ON "repayments" TO "authenticated" WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "repayments_update_admin" ON "repayments" TO "authenticated" USING (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
)) WITH CHECK (exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
ALTER POLICY "savings_select_own_or_admin" ON "savings" TO "authenticated" USING ("savings"."user_id" = (select auth.jwt() ->> 'sub') or exists (
  select 1 from "user"
  where "user".id = (select auth.jwt() ->> 'sub')
    and "user".role = 'admin'
));--> statement-breakpoint
DROP TABLE "user_role";--> statement-breakpoint
DROP TYPE "role";