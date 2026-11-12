import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import "dotenv/config"

const connection = process.env.DB!
const client = postgres(connection, {prepare: false})
export const db = drizzle({client})