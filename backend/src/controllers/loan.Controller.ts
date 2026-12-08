import type { Request, Response } from "express"
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { withUser } from "../db/with-user";
import { complaints, loanDetails, loanSettings, loanTable, repayments, savingsTable } from "../db/schema";
import { eq, and, notInArray, sum } from "drizzle-orm"
import { calculatePayout } from "../lib/payout";
import { db } from "../db/db";
import { z } from "zod";

export async function loanAmount(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [loan] = await withUser(session.user.id, (tx) => tx.select().from(loanTable).where(and(eq(loanTable.userId, session.user.id), notInArray(loanTable.loanStatus, ["paid_off", "cancelled"]))).limit(1))
    if (!loan) {
      res.status(404).json({ success: false, message: "no loan found" })
      return
    }
    return res.status(200).json({ success: true, message: "success", data: loan })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed fetching loan" })
  }
}

export async function allLoans(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const [totalLoans] = await db.select({ total: sum(loanTable.balance) }).from(loanTable)
    const total = totalLoans?.total ?? "0.00"
    return res.status(200).json({ success: true, message: "success", data: total })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed fetching loans" })
  }
}

export async function getRepayments(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }

    const loanId = z.uuid().safeParse(req.params.id)
    if (!loanId.success) {
      res.status(400).json({ success: false, message: "invalid loan id" })
      return
    }

    const loanRepayments = await withUser(session.user.id, (tx) =>
      tx.select().from(repayments).where(eq(repayments.loanId, loanId.data))
    )
    return res.status(200).json({ success: true, message: "repayments retrieved", data: loanRepayments })
  } catch (error) {
    console.error("an error occurred", error)
    return res.status(500).json({ success: false, message: "failed fetching repayments" })
  }
}

export async function getLoanPolicies(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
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
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const amount = Number(req.body?.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ success: false, message: "loan amount request be a positive number" })
      return
    }
    const loanRequest = await withUser(session.user.id, async (tx) => {
      const [setting] = await tx.select().from(loanSettings).limit(1)
      if (!setting) {
        throw new Error("loan setting missing")
      }
      const [loan] = await tx.insert(loanTable).values({
        principal: amount.toFixed(2),
        balance: amount.toFixed(2),
        userId: session.user.id,
        loanSettingsId: setting.loanSettingId,
        rollOverRate: setting.rollOverRate
      }).returning()
      if (!loan) {
        throw new Error("loan was not created");
      }

      await tx.insert(loanDetails).values({
        loanDetailsId: loan?.loanId,
        loanRequestStatus: "pending"
      })

      return loan
    })
    return res.status(201).json({ success: true, message: "loan request created", data: loanRequest })
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({ success: false, message: "failed making loan request" })
  }
}

export async function getSavings(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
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
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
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

export async function getComplaints(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const complaint = await withUser(session?.user?.id, async (tx) =>
      await tx.select({ message: complaints.message, complaintStatus: complaints.complaintsStatus }).from(complaints).where(and(eq(complaints.userId, session?.user?.id)))
    )
    res.status(200).json({ success: true, message: "success", data: complaint })
  } catch (error) {
    res.status(500).json({ success: false, message: "could not get complaint" })
    console.error("something went wrong", error)
  }
}


export async function createComplaint(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const complaintMessage = req.body?.complaintMessage
    if (typeof complaintMessage !== "string" || complaintMessage.trim() === "") {
      res.status(400).json({ success: false, message: "message body must include text and cannot be empty" })
      return
    }
    const created = await withUser(session.user.id, async (tx) => {
      const [row] = await tx.insert(complaints).values({
        userId: session.user.id,
        message: complaintMessage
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
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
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

export async function signOut(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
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
      res.setHeader("Set-Cookies", cookies)
    }
    return res.status(200).json({ success: true, message: "signed out" })
  } catch (error) {
    console.error("something went wrong", error)
    return res.status(500).json({ success: false, message: "could not sign you out" })
  }
}