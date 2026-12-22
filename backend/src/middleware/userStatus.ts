import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth";
import type { Request, Response, NextFunction } from "express";

export default async function userStatus(req: Request, res: Response, next: NextFunction) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers)
  })
  if (!session?.user.id) {
    return res.status(401).json({ success: false, message: "you are not signed in" })
  }
  if (session.user.banned === true) {
    return res.status(403).json({success: false, message: "you have been banned and no longer able to access the application, please contact you administrator"})
  }
  return next()
}