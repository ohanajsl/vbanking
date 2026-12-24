import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connection = process.env.DB;
if (!connection) {
  throw new Error("Database connection string (DB) is missing");
}
const client = postgres(connection, { prepare: false });

export const db = drizzle({ client });
