import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connection = process.env.DB;
if (!connection) {
  throw new Error("Database connection string (DB) is missing");
}
const client = postgres(connection, {
  prepare: false,
  max: 1,
  connect_timeout: 10,
  idle_timeout: 20,
  ssl: "require",
});

export const db = drizzle({ client });
