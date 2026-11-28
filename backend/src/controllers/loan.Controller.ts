import type { Request, Response} from "express"
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";
import { withUser } from "../db/with-user";
import { loanTable } from "../db/schema";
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
    }
    return res.status(200).json({message: "success", data: loan})
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({message: "failed fetching loan"})
  }
}

export async function totalLoans(req: Request, res: Response) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers)
    })
    if (!session?.user.id) {
      res.status(401).json({message: "you are not signed in"})
      return
    }
    const [totalLoans] = await withUser(session?.user.id, (tx) => tx.select({total: sum(loanTable.balance)}).from(loanTable))
    if(!totalLoans) {
      res.status(404).json({message: "no loans found"})
      return
    }
    return res.status(200).json({message: "success", data: totalLoans})
  } catch (error) {
    console.error("an error occurred", error)
    res.status(500).json({message: "failed fetching loans"})
  }
}