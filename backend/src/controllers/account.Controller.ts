import type { Request, Response } from "express"
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth"
import { getRequestSession } from "../lib/request-session";

export async function changePassword(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const { currentPassword, newPassword } = await req.body
    await auth.api.changePassword({
      body: {
        currentPassword: currentPassword,
        newPassword: newPassword,
        revokeOtherSessions: true
      },
      headers: fromNodeHeaders(req.headers)
    })
    return res.status(200).json({ success: true, message: "password changed successfully" })
  } catch (error) {
    console.error("something went wrong", error)
    return res.status(500).json({ success: false, message: "could not change your password" })
  }
}

export async function deleteAccount(req: Request, res: Response) {
  try {
    const session = await getRequestSession(req);
    if (!session?.user?.id) {
      res.status(401).json({ success: false, message: "you are not signed in" })
      return
    }
    const { password } = await req.body
    await auth.api.deleteUser({
      body: {
        password: password
      },
      headers: fromNodeHeaders(req.headers)
    })
    return res.status(200).json({ success: true, message: "account deleted successfully" })
  } catch (error) {
    console.error("something went wrong", error)
    return res.status(500).json({ success: false, message: "could not delete your account" })
  }
}