import {
  date,
  index,
  integer,
  pgEnum,
  pgPolicy,
  pgTable,
  numeric,
  text,
  timestamp,
  uuid,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { authenticatedRole } from "drizzle-orm/supabase";
import { user } from "./auth-schema";
import { defineRelations, sql } from "drizzle-orm";

const currentUserId = sql`(select auth.jwt() ->> 'sub')`;

const isAdmin = sql`exists (
  select 1 from "user"
  where "user".id = ${currentUserId}
    and "user".role = 'admin'
)`;

export const loanStatus = pgEnum("loan_status", [
  "active",
  "paid_off",
  "overdue",
  "no active loan",
  "defaulted",
]);
export const loanRequestStatus = pgEnum("loan_request_status", [
  "approved",
  "rejected",
  "pending",
  "no active request",
  "cancelled",
]);

export const repaymentStatus = pgEnum("repayments_status", [
  "none",
  "no payment",
  "paid",
  "completed",
]);

export const complaintStatus = pgEnum("complaint_status", [
  "pending",
  "resolved",
  "rejected",
  "no active complaint",
]);

export const loanTable = pgTable(
  "loans",
  {
    loanId: uuid("loan_id").defaultRandom().primaryKey(),
    loanStatus: loanStatus("loan_status").default("no active loan").notNull(),
    principal: numeric("principal", { precision: 12, scale: 2 }).notNull(),
    balance: numeric("balance", { precision: 12, scale: 2 }).notNull(),
    loanSettingsId: uuid("loanSettings_Id")
      .notNull()
      .references(() => loanSettings.loanSettingId, { onDelete: "restrict" }),
    givenAt: timestamp("given_at"),
    dueDate: timestamp("due_date"),
    rolloverPeriodsApplied: integer("rollover_periods_applied")
      .default(0)
      .notNull(),
    lastRolloverAt: timestamp("last_rollover_at"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    rollOverRate: numeric("rollover_rate", {
      precision: 5,
      scale: 4,
    }).notNull(),
  },
  (t) => [
    uniqueIndex("one_loan_per_user")
      .on(t.userId)
      .where(sql`${t.loanStatus} in ('active', 'defaulted', 'overdue')`),
    index("loans_user_id_idx").on(t.userId),

    pgPolicy("loans_select_all", {
      for: "select",
      to: authenticatedRole,
      using: sql`true`,
    }),

    pgPolicy("loans_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${currentUserId}
        and ${t.loanStatus} = 'no active loan'
        and ${t.givenAt} is null`,
    }),
    pgPolicy("loans_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const loanRequests = pgTable(
  "loan_requests",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    appliedAt: timestamp("applied_at").defaultNow(),
    userId: text("userId")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    loanRequestStatus: loanRequestStatus("loan_request_status")
      .default("no active request")
      .notNull(),
  },
  (t) => [
    uniqueIndex("one_loan_request_per_user")
      .on(t.userId)
      .where(sql`${t.loanRequestStatus} = 'pending'`),

    pgPolicy("loan_requests_select_all", {
      for: "select",
      to: authenticatedRole,
      using: sql`true`,
    }),

    pgPolicy("loan_requests_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${currentUserId}
        and ${t.loanRequestStatus} = 'pending'`,
    }),

    pgPolicy("loan_requests_cancel_own", {
      for: "update",
      to: authenticatedRole,
      using: sql`${t.userId} = ${currentUserId} and ${t.loanRequestStatus} = 'pending'`,
      withCheck: sql`${t.userId} = ${currentUserId} and ${t.loanRequestStatus} = 'cancelled'`,
    }),

    pgPolicy("loan_requests_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const repayments = pgTable(
  "repayments",
  {
    repaymentsId: uuid("repaymentId").defaultRandom().primaryKey(),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    loanId: uuid("loan_id")
      .notNull()
      .references(() => loanTable.loanId, { onDelete: "restrict" }),
    paidAt: timestamp("paid_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    status: repaymentStatus("repayment_status").default("none").notNull(),
  },
  (t) => [
    index("repayments_loan_id_idx").on(t.loanId),

    pgPolicy("repayments_select_own_or_admin", {
      for: "select",
      to: authenticatedRole,
      using: sql`
        exists (
          select 1 from loans
          where loans.loan_id = repayments.loan_id
            and loans.user_id = ${currentUserId}
        ) or ${isAdmin}
      `,
    }),
    pgPolicy("repayments_insert_admin", {
      for: "insert",
      to: authenticatedRole,
      withCheck: isAdmin,
    }),
    pgPolicy("repayments_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const loanSettings = pgTable(
  "loan_settings",
  {
    rollOverRate: numeric("rollover_rate", { precision: 5, scale: 4 })
      .default("0.1500")
      .notNull(),
    loanSettingId: uuid("id").defaultRandom().primaryKey().notNull(),
  },
  () => [
    pgPolicy("loan_settings_select_all", {
      for: "select",
      to: authenticatedRole,
      using: sql`true`,
    }),
    pgPolicy("loan_settings_insert_admin", {
      for: "insert",
      to: authenticatedRole,
      withCheck: isAdmin,
    }),
    pgPolicy("loan_settings_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const savingsTable = pgTable(
  "savings",
  {
    savingsId: uuid("saving_id").defaultRandom().primaryKey(),
    savings: numeric("savings", { precision: 12, scale: 2 })
      .default("0.00")
      .notNull(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    createdAt: date("createdAt").defaultNow().notNull(),
    payout: numeric("payout", { precision: 12, scale: 2 }).default("0.00"),
  },
  (t) => [
    pgPolicy("savings_select_own_or_admin", {
      for: "select",
      to: authenticatedRole,
      using: sql`${t.userId} = ${currentUserId} or ${isAdmin}`,
    }),
  ],
);

export const complaints = pgTable(
  "complaints",
  {
    complaintId: uuid("complaint_id").defaultRandom().primaryKey(),
    message: text("message").notNull(),
    response: text("response"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    complaintsStatus: complaintStatus("complaint_status")
      .default("no active complaint")
      .notNull(),
  },
  (t) => [
    index("complaints_user_id_idx").on(t.userId),
    uniqueIndex("one_complaint_per_user")
      .on(t.userId)
      .where(sql`${t.complaintsStatus} = 'pending'`),

    pgPolicy("complaints_select_own_or_admin", {
      for: "select",
      to: authenticatedRole,
      using: sql`${t.userId} = ${currentUserId} or ${isAdmin}`,
    }),
    pgPolicy("complaints_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${currentUserId}
        and ${t.response} is null
        and ${t.complaintsStatus} in ('no active complaint', 'pending')`,
    }),
    pgPolicy("complaints_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const relations = defineRelations(
  {
    user,
    loanTable,
    loanRequests,
    savingsTable,
    loanSettings,
    repayments,
    complaints,
  },
  (r) => ({
    loanTable: {
      user: r.one.user({
        from: r.loanTable.userId,
        to: r.user.id,
      }),
      repayments: r.many.repayments(),
      loanSettings: r.one.loanSettings({
        from: r.loanTable.loanSettingsId,
        to: r.loanSettings.loanSettingId,
      }),
    },
    loanRequests: {
      user: r.one.user({
        from: r.loanRequests.userId,
        to: r.user.id,
      }),
    },
    savingsTable: {
      user: r.one.user({
        from: r.savingsTable.userId,
        to: r.user.id,
      }),
    },
    loanSettings: {
      loanTable: r.many.loanTable(),
    },
    repayments: {
      loanTable: r.one.loanTable({
        from: r.repayments.loanId,
        to: r.loanTable.loanId,
      }),
    },
    complaints: {
      user: r.one.user({
        from: r.complaints.userId,
        to: r.user.id,
      }),
    },
    user: {
      complaints: r.many.complaints(),
      savingsTable: r.one.savingsTable({
        from: r.user.id,
        to: r.savingsTable.userId,
      }),
      loanTable: r.many.loanTable(),
      loanRequests: r.many.loanRequests(),
    },
  }),
);

export * from "./auth-schema";