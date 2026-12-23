import { and, eq, inArray } from "drizzle-orm";
import { db } from "../db/db";
import { loanTable } from "../db/schema";
import { addMonths } from "./due-date";
import {
  accrueBalance,
  amountToCents,
  LOAN_TERM_MONTHS,
  rolloverPeriodsDue,
} from "./loan-policy";

export async function maintainLoanRecords(userId?: string, now = new Date()) {
  return db.transaction(async (tx) => {
    const openLoanStatuses = ["active", "overdue", "defaulted"] as const;
    const conditions = [
      inArray(loanTable.loanStatus, [...openLoanStatuses]),
      ...(userId ? [eq(loanTable.userId, userId)] : []),
    ];
    const loans = await tx
      .select()
      .from(loanTable)
      .where(and(...conditions))
      .for("update");

    let updatedCount = 0;
    for (const loan of loans) {
      const dueDate = loan.givenAt
        ? addMonths(loan.givenAt, LOAN_TERM_MONTHS)
        : loan.dueDate;
      let loanStatus = loan.loanStatus;
      let balance = loan.balance;
      let rolloverPeriodsApplied = loan.rolloverPeriodsApplied;
      let lastRolloverAt = loan.lastRolloverAt;

      if (dueDate && dueDate <= now && loanStatus !== "defaulted") {
        loanStatus = "defaulted";
      }

      if (amountToCents(balance) <= 0n) {
        loanStatus = "paid_off";
      } else if (loan.givenAt) {
        const periodsDue = rolloverPeriodsDue(loan.principal, loan.givenAt, now);
        const unappliedPeriods = Math.max(
          0,
          periodsDue - rolloverPeriodsApplied,
        );
        if (unappliedPeriods > 0) {
          balance = accrueBalance(balance, loan.rollOverRate, unappliedPeriods);
          rolloverPeriodsApplied += unappliedPeriods;
          lastRolloverAt = now;
        }
      }

      const changed =
        dueDate?.getTime() !== loan.dueDate?.getTime() ||
        loanStatus !== loan.loanStatus ||
        balance !== loan.balance ||
        rolloverPeriodsApplied !== loan.rolloverPeriodsApplied ||
        lastRolloverAt?.getTime() !== loan.lastRolloverAt?.getTime();

      if (changed) {
        await tx
          .update(loanTable)
          .set({
            dueDate,
            loanStatus,
            balance,
            rolloverPeriodsApplied,
            lastRolloverAt,
          })
          .where(eq(loanTable.loanId, loan.loanId));
        updatedCount += 1;
      }
    }

    return updatedCount;
  });
}
