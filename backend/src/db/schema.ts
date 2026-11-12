import {
  index,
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

//rls setup

// The app user's id for this transaction (NULL if unset)
const currentUserId = sql`(select auth.jwt() ->> 'sub')`;

// True when the current user has the admin role
const isAdmin = sql`exists (
  select 1 from user_role
  where user_role.user_id = ${currentUserId}
    and user_role.role = 'admin'
)`;

export const role = pgEnum("role", ["admin", "user"]);
export const loanStatus = pgEnum("loan_status", [
  "active",
  "paid_off",
  "overdue",
  "cancelled",
  "none",
]);
export const loanRequestStatus = pgEnum("loan_request_status", [
  "approved",
  "rejected",
  "pending",
  "none",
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
  "none",
]);


export const Roles = pgTable(
  "user_role",
  {
    role: role("role").default("user").notNull(),
    userId: text("user_id")
      .primaryKey()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [
    // Users see only their own row. Do NOT add isAdmin here: isAdmin reads
    // this table, so it would recurse. Role changes/listing use the server.
    pgPolicy("user_role_select_own", {
      for: "select",
      to: authenticatedRole,
      using: sql`${t.userId} = ${currentUserId}`,
    }),
  ],
);

export const loanTable = pgTable(
  "loans",
  {
    loanId: uuid("loan_id").defaultRandom().primaryKey(),
    loanStatus: loanStatus("loan_status").default("none").notNull(),
    principal: numeric("principal", { precision: 12, scale: 2 }).notNull(),
    balance: numeric("balance", { precision: 12, scale: 2 }).notNull(),
    loanSettingsId: uuid("loanSettings_Id")
      .notNull()
      .references(() => loanSettings.loanSettingId, { onDelete: "restrict" }),
    appliedAt: timestamp("applied_at").defaultNow().notNull(),
    givenAt: timestamp("given_at"),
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
      .where(sql`${t.loanStatus} not in ('paid_off', 'cancelled')`),
    index("loans_user_id_idx").on(t.userId),

    // Everyone signed in can see all loans (your "see others' requests" rule)
    pgPolicy("loans_select_all", {
      for: "select",
      to: authenticatedRole,
      using: sql`true`,
    }),
    // A user can only create a loan for themselves, as a fresh request
    pgPolicy("loans_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${currentUserId}
        and ${t.loanStatus} = 'none'
        and ${t.givenAt} is null`,
    }),
    // Only admins can change loans. No delete policy, so deletes are denied.
    pgPolicy("loans_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

export const loanDetails = pgTable(
  "loan_details",
  {
    loanDetailsId: uuid("loan_id")
      .primaryKey()
      .references(() => loanTable.loanId, { onDelete: "cascade" }),
    loanRequestStatus: loanRequestStatus("loan_request_status")
      .default("none")
      .notNull(),
  },
  () => [
    pgPolicy("loan_details_select_all", {
      for: "select",
      to: authenticatedRole,
      using: sql`true`,
    }),
    // Insert only for your own loan, and only as none/pending
    pgPolicy("loan_details_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`
        exists (
          select 1 from loans
          where loans.loan_id = loan_details.loan_id
            and loans.user_id = ${currentUserId}
        )
        and loan_details.loan_request_status in ('none', 'pending')
      `,
    }),
    pgPolicy("loan_details_update_admin", {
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

    // See repayments of your own loan, or all if admin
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
  },
  (t) => [
    // Read-only for users. Balance changes go through trusted server code.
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
      .default("none")
      .notNull(),
  },
  (t) => [
    index("complaints_user_id_idx").on(t.userId),

    pgPolicy("complaints_select_own_or_admin", {
      for: "select",
      to: authenticatedRole,
      using: sql`${t.userId} = ${currentUserId} or ${isAdmin}`,
    }),
    // File a complaint for yourself, with no response and a fresh status
    pgPolicy("complaints_insert_own", {
      for: "insert",
      to: authenticatedRole,
      withCheck: sql`${t.userId} = ${currentUserId}
        and ${t.response} is null
        and ${t.complaintsStatus} in ('none', 'pending')`,
    }),
    // Only admins respond to or change complaints
    pgPolicy("complaints_update_admin", {
      for: "update",
      to: authenticatedRole,
      using: isAdmin,
      withCheck: isAdmin,
    }),
  ],
);

//relations

export const relations = defineRelations(
  {
    user,
    Roles,
    loanTable,
    loanDetails,
    savingsTable,
    loanSettings,
    repayments,
    complaints,
  },
  (r) => ({
    Roles: {
      user: r.one.user({
        from: r.Roles.userId,
        to: r.user.id,
      }),
    },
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
      loanDetails: r.one.loanDetails({
        from: r.loanTable.loanId,
        to: r.loanDetails.loanDetailsId,
      }),
    },
    loanDetails: {
      loanTable: r.one.loanTable({
        from: r.loanDetails.loanDetailsId,
        to: r.loanTable.loanId,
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
      Roles: r.one.Roles({
        from: r.user.id,
        to: r.Roles.userId,
      }),
    },
  }),
);

//export all
export * from "./auth-schema";
export * from "./schema";
