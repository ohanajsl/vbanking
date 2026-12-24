import type { NextFunction, Request, Response } from "express";
import { getRequestSession } from "../lib/request-session";

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const session = await getRequestSession(req);
  if (!session?.user?.id) {
    return res.status(401).json({
      success: false,
      message: "you are not signed in",
    });
  }

  if (session.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "administrator access is required",
    });
  }

  return next();
}
