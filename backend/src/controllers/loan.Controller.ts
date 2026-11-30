import type { Request, Response} from "express"
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { withUser } from "../db/with-user";
import { loanDetails, loanSettings, loanTable, user } from "../db/schema";
import {eq, and, notInArray, sum} from "drizzle-orm"

export async function loanAmount(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({message: "you are not signed in"})
      return
    }
    const [loan] = await withUser(session.user.id, (tx) => tx.select().from(loanTable).where(and(eq(loanTable.userId, session.user.id), notInArray(loanTable.loanStatus, ["paid_off", "cancelled"]))).limit(1))
    if(!loan) {
      res.status(404).json({message: "no loan found"})
      return
    }
    return res.status(200).json({message: "success", data: loan})
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({message: "failed fetching loan"})
  }
}

export async function allLoans(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user.id) {
      res.status(401).json({message: "you are not signed in"})
      return
    }
    const [totalLoans] = await withUser(session?.user.id, (tx) => tx.select({total: sum(loanTable.balance)}).from(loanTable))
    const total = totalLoans?.total ?? "0.00"
    return res.status(200).json({message: "success", data: total})
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({message: "failed fetching loans"})
  }
}

export async function newRequest(req: Request, res: Response) {
  try {
    const session =  await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user?.id) {
      res.status(401).json({message: "you are not signed in"})
      return 
    }
    const amount = Number(req.body?.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({message: "loan amount request be a positive number"})
      return
    }
    const loanRequest = await withUser(session.user.id, async (tx) => {
      const [setting] = await tx.select().from(loanSettings).limit(1)
      if(!setting) {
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
        throw new Error("loan was not created"); // 3
      }

    await tx.insert(loanDetails).values({
      loanDetailsId: loan?.loanId,
      loanRequestStatus: "pending"
    })

    return loan
    })
    return res.status(201).json({message: "loan request created", data: loanRequest})
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({message: "failed making loan request"})
  }
}

export async function getSavings(req: Request, res: Response) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers)
  })
  if (session?.user?.id) {
    res.status(401).json({message: "you are not signed in"})
    return
  }
}