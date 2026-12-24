import type { Request, Response } from "express";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "../db/db";
import { loanTable } from "../db/schema";
import { user } from "../db/auth-schema";
import { maintainLoanRecords } from "../lib/loan-lifecycle";

export async function getLoanDueDateReport(_req: Request, res: Response) {
  try {
    await maintainLoanRecords();
    const loans = await db
      .select({
        userId: loanTable.userId,
        userName: user.name,
        loanId: loanTable.loanId,
        status: loanTable.loanStatus,
        dueDate: loanTable.dueDate,
        balance: loanTable.balance,
      })
      .from(loanTable)
      .innerJoin(user, eq(loanTable.userId, user.id))
      .where(
        inArray(loanTable.loanStatus, ["active", "overdue", "defaulted"]),
      )
      .orderBy(asc(loanTable.dueDate), asc(user.name));

    return res.status(200).json({
      success: true,
      message: "loan due-date report retrieved",
      data: loans,
    });
  } catch (error) {
    console.error("could not load loan due-date report", error);
    return res.status(500).json({
      success: false,
      message: "could not load loan due-date report",
    });
  }
}
