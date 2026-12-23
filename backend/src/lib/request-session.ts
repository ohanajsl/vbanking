import { fromNodeHeaders } from "better-auth/node";
import type { Request } from "express";
import { auth } from "./auth";

type SessionLookup = ReturnType<typeof auth.api.getSession>;

const sessionLookups = new WeakMap<Request, SessionLookup>();

export function getRequestSession(req: Request): SessionLookup {
  const cached = sessionLookups.get(req);
  if (cached) {
    return cached;
  }

  const lookup = auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  sessionLookups.set(req, lookup);
  return lookup;
}
