import type { Request, Response } from "express"
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { withUser } from "../db/with-user";
import { complaints, loanSettings, loanTable, repayments, savingsTable, loanRequests } from "../db/schema";
import { eq, and, sum, inArray, sql, gte } from "drizzle-orm"
import { calculatePayout } from "../lib/payout";
import { db } from "../db/db";
import { z } from "zod";
import { daysRemaining } from "../lib/due-date";
import { user as accountUser } from "../db/auth-schema";
import { maintainLoanRecords } from "../lib/loan-lifecycle";
import { nextRolloverDate } from "../lib/loan-policy";
import { getRequestSession } from "../lib/request-session";

export async function loanAmount(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    await maintainLoanRecords(session.user.id)
    const [loan] = await withUser(session.user.id, (tx) => tx.select().from(loanTable).where(and(eq(loanTable.userId, session.user.id), inArray(loanTable.loanStatus, ["active", "defaulted", "overdue"]))).limit(1))
    if (!loan) {
      res.status(404).json({ success: false, message: "no loan found" })
      return
    }
    const daysLeft = loan.dueDate ? daysRemaining(new Date(loan.dueDate)) : null
    return res.status(200).json({
      success: true,
      message: "success",
      data: {
        ...loan,
        daysRemaining: daysLeft,
        nextRolloverAt: nextRolloverDate(
          loan.principal,
          loan.givenAt,
          loan.rolloverPeriodsApplied,
        ),
      },
    })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed fetching loan" })
  }
}

export async function allLoans(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [totalLoans] = await db.select({ total: sum(loanTable.balance) }).from(loanTable).where(gte(loanTable.givenAt, sql`now() - interval '6 months'`))
    const total = totalLoans?.total ?? "0.00"
    return res.status(200).json({ success: true, message: "success", data: total })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed fetching loans" })
  }
}

export async function getRepayments(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }

    await maintainLoanRecords(session.user.id)
    const [loan] = await withUser(session.user.id, (tx) =>
      tx.select({ loanId: loanTable.loanId }).from(loanTable).where(and(eq(loanTable.userId, session.user.id), inArray(loanTable.loanStatus, ["active", "defaulted", "overdue"]))).limit(1)
    )
    if (!loan) {
      res.status(200).json({ success: true, message: "no active loan", data: [] })
      return
    }

    const loanRepayments = await withUser(session.user.id, (tx) =>
      tx.select().from(repayments).where(eq(repayments.loanId, loan.loanId))
    )
    return res.status(200).json({ success: true, message: "repayments retrieved", data: loanRepayments })
  } catch (error) {
    console.error("an error occurred", error)
    return res.status(500).json({ success: false, message: "failed fetching repayments" })
  }
}

export async function getLoanPolicies(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }

    const policies = await withUser(session.user.id, (tx) =>
      tx.select().from(loanSettings)
    )
    return res.status(200).json({ success: true, message: "loan policies retrieved", data: policies })
  } catch (error) {
    console.error("an error occurred", error)
    return res.status(500).json({ success: false, message: "failed fetching loan policies" })
  }
}

export async function newLoanRequest(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [existingLoan] = await withUser(session.user.id, (tx) =>
      tx.select({ loanId: loanTable.loanId })
        .from(loanTable)
        .where(and(eq(loanTable.userId, session.user.id), inArray(loanTable.loanStatus, ["active", "defaulted", "overdue"])))
        .limit(1)
    )
    if (existingLoan) {
      res.status(409).json({ success: false, message: "you already have an active loan" })
      return
    }
    const [existingRequest] = await withUser(session.user.id, (tx) =>
      tx.select({ id: loanRequests.id })
        .from(loanRequests)
        .where(and(eq(loanRequests.userId, session.user.id), eq(loanRequests.loanRequestStatus, "pending")))
        .limit(1)
    )
    if (existingRequest) {
      res.status(409).json({ success: false, message: "you already have a pending loan request" })
      return
    }
    const amount = z.coerce.number("invalid input only numbers are allowed").min(1, "amount cannot be empty, at least 1").positive("only positive values are allowed").safeParse(req.body?.amount)
    if (!amount.success) {
      return res.status(400).json({
        success: false,
        message: "loan amount maybe malformed or in an invalid format, only numbers are allowed",
        errors: amount.error.issues
      })
    }
    const loanRequest = await withUser(session.user.id, async (tx) => {
      const [requestAmount] = await tx.insert(loanRequests).values({
        userId: session.user.id,
        amount: amount.data.toFixed(2),
        loanRequestStatus: "pending"
      }).returning()
      return requestAmount
    })
    return res.status(201).json({ success: true, message: "loan request created", data: loanRequest })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed making loan request" })
  }
}

export async function getLoanRequest(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [loanRequest] = await withUser(session.user.id, (tx) =>
      tx.select().from(loanRequests)
        .where(and(eq(loanRequests.userId, session.user.id), eq(loanRequests.loanRequestStatus, "pending")))
        .limit(1)
    )
    res.status(200).json({ success: true, message: "loan request retrieved", data: loanRequest ?? null })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed fetching loan request" })
  }
}

export async function cancelLoanRequest(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const cancelLoan = await withUser(session.user.id, async (tx) => {
      const cancelRequest = await tx.update(loanRequests).set({
        loanRequestStatus: "cancelled"
      }).where(and(eq(loanRequests.userId, session.user.id), eq(loanRequests.loanRequestStatus, "pending"))).returning()
      return cancelRequest
    })
    if (cancelLoan.length === 0) {
      res.status(404).json({ success: false, message: "loan request was not found" })
      return
    }
    return res.status(200).json({ success: true, message: "loan successfully cancelled", data: cancelLoan })
  } catch (error) {
    console.error("something went wrong", error)
    res.status(500).json({ success: false, message: "failed to cancel loan" })

  }
}

export async function getSavings(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [saving] = await withUser(session?.user?.id, async (tx) => tx.select({ saving: savingsTable.savings }).from(savingsTable).where(and(eq(savingsTable.userId, session.user.id))).limit(1))
    return res.status(200).json({ success: true, message: "success", data: saving ?? null })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not get saving" })
    console.error("something went wrong", error)
  }
}

export async function totalSavings(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [allSavings] = await db.select({ total: sum(savingsTable.savings) }).from(savingsTable)
    const total = allSavings?.total ?? "0.00"
    return res.status(200).json({ success: true, message: "success", data: total })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not get all savings" })
    console.error("something went wrong", error)
  }
}

export async function getDashboardSummary(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" });
      return;
    }

    const [allSavings, savingsByUser] = await Promise.all([
      db.select({ total: sum(savingsTable.savings) }).from(savingsTable),
      db.select({
        userId: savingsTable.userId,
        total: sum(savingsTable.savings),
      }).from(savingsTable)
        .groupBy(savingsTable.userId),
    ]);
    const payout = calculatePayout(savingsByUser).find(
      (row) => row.userId === session.user.id,
    );

    return res.status(200).json({
      success: true,
      message: "dashboard summary retrieved",
      data: {
        totalSavings: allSavings[0]?.total ?? "0.00",
        payout: payout?.payout ?? "0.00",
      },
    });
  } catch (error) {
    console.error("could not load dashboard summary", error);
    return res.status(500).json({
      success: false,
      message: "could not load dashboard summary",
    });
  }
}

export async function getComplaints(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const complaint = await withUser(session?.user?.id, async (tx) =>
      await tx.select({ message: complaints.message, complaintStatus: complaints.complaintsStatus }).from(complaints).where(eq(complaints.userId, session?.user?.id))
    )
    res.status(200).json({ success: true, message: "success", data: complaint })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not get complaint" })
    console.error("something went wrong", error)
  }
}


export async function createComplaint(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const complaintMessage = req.body?.complaintMessage
    if (typeof complaintMessage !== "string" || complaintMessage.trim() === "") {
      res.status(400).json({ success: false, message: "message body must include text and cannot be empty" })
      return
    }
    const [pending] = await withUser(session.user.id, (tx) =>
      tx.select({ id: complaints.complaintId })
        .from(complaints)
        .where(and(eq(complaints.userId, session.user.id), eq(complaints.complaintsStatus, "pending")))
        .limit(1)
    )
    if (pending) {
      res.status(409).json({ success: false, message: "you already have a pending complaint" })
      return
    }
    const created = await withUser(session.user.id, async (tx) => {
      const [row] = await tx.insert(complaints).values({
        userId: session.user.id,
        message: complaintMessage,
        complaintsStatus: "pending"
      }).returning()
      return row
    })
    res.status(201).json({ success: true, message: "success", data: created })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not create complaint" })
    console.error("something went wrong", error)
  }
}

export async function payout(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const row = await db.select({ userId: savingsTable.userId, total: sum(savingsTable.savings) }).from(savingsTable).groupBy(savingsTable.userId)
    const mine = calculatePayout(row).find((p) => p.userId === session?.user?.id)
    res.status(200).json({ success: true, message: "success", data: mine?.payout ?? "0.00" })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not calculate payout" })
    console.error("something went wrong", error)
  }
}

export async function getGroupStatistics(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }

    await maintainLoanRecords()
    const [users, savings, loans] = await Promise.all([
      db.select({ id: accountUser.id, name: accountUser.name }).from(accountUser),
      db.select({ userId: savingsTable.userId, total: savingsTable.savings }).from(savingsTable),
      db.select({
        userId: loanTable.userId,
        loanId: loanTable.loanId,
        loanStatus: loanTable.loanStatus,
        principal: loanTable.principal,
        balance: loanTable.balance,
        dueDate: loanTable.dueDate,
      }).from(loanTable).where(and(inArray(loanTable.loanStatus, ["active", "defaulted", "overdue"]), gte(loanTable.givenAt, sql`now() - interval '6 months'`))),
    ])

    const payouts = calculatePayout(savings.map((row) => ({
      userId: row.userId,
      total: row.total,
    })))
    const payoutByUser = new Map(payouts.map((row) => [row.userId, row.payout]))
    const loanByUser = new Map(loans.map((loan) => [loan.userId, loan]))
    const savingsByUser = new Map(savings.map((row) => [row.userId, row.total]))
    const toCents = (amount: string) => {
      const [whole, fraction = ""] = amount.split(".")
      return BigInt(whole ?? "0") * 100n + BigInt(fraction.padEnd(2, "0").slice(0, 2))
    }
    const totalSavings = savings.reduce((total, row) => total + toCents(row.total), 0n)
    const totalPayout = payouts.reduce((total, row) => total + toCents(row.payout), 0n)
    const totalLoanBalance = loans.reduce((total, loan) => total + toCents(loan.balance), 0n)
    const formatMoney = (cents: bigint) => `${cents / 100n}.${String(cents % 100n).padStart(2, "0")}`

    const members = users.map((member) => {
      const loan = loanByUser.get(member.id)
      const dueDate = loan?.dueDate ?? null
      return {
        id: member.id,
        name: member.name,
        savings: savingsByUser.get(member.id) ?? "0.00",
        payout: payoutByUser.get(member.id) ?? "0.00",
        loan: loan ? {
          loanId: loan.loanId,
          status: loan.loanStatus,
          principal: loan.principal,
          balance: loan.balance,
          dueDate,
          daysRemaining: dueDate ? daysRemaining(new Date(dueDate)) : null,
        } : null,
      }
    })

    return res.status(200).json({
      success: true,
      message: "group statistics retrieved",
      data: {
        totalMembers: users.length,
        totalSavings: formatMoney(totalSavings),
        totalCashpot: formatMoney(totalSavings),
        totalPayout: formatMoney(totalPayout),
        outstandingLoanBalance: formatMoney(totalLoanBalance),
        activeLoanCount: loans.filter((loan) => loan.loanStatus === "active").length,
        overdueLoanCount: loans.filter((loan) => loan.loanStatus === "overdue").length,
        defaultedLoanCount: loans.filter((loan) => loan.loanStatus === "defaulted").length,
        users: members,
      },
    })
  } catch (error) {
    console.error("an error occurred", error)
    return res.status(500).json({ success: false, message: "failed fetching group statistics" })
  }
}

export async function signOut(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const { headers } = await auth.api.signOut({
      headers: fromNodeHeaders(req.headers),
      returnHeaders: true
    })
    const cookies = headers.getSetCookie()
    if (cookies.length > 0) {
      res.setHeader("Set-Cookie", cookies)
    }
    return res.status(200).json({ success: true, message: "signed out" })
  } catch (error) {
    console.error("something went wrong", error)
    return res.status(500).json({ success: false, message: "could not sign you out" })
  }
}