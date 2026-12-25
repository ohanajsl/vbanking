import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

const connection = process.env.DB;
if (!connection) {
  throw new Error("Database connection string (DB) is missing");
}
const pool = new pg.Pool({
  connectionString: connection,
  max: 5,
  idleTimeoutMillis: 20_000,
  connectionTimeoutMillis: 10_000,
});

export const db = drizzle({ client: pool });
