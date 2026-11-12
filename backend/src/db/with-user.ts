import { sql } from "drizzle-orm";
import { db } from "./db";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

// Runs `run` as the signed-in user, so RLS policies apply.
// userId comes from your verified Better Auth session
export async function withUser<T>(userId: string, run: (tx: Tx) => Promise<T>) {
  const claims = JSON.stringify({ sub: userId, role: "authenticated" });
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select set_config('request.jwt.claims', ${claims}, true)`,
    );
    await tx.execute(
      sql`select set_config('request.jwt.claim.sub', ${userId}, true)`,
    );
    await tx.execute(sql`set local role authenticated`);
    return run(tx);
  });
}
