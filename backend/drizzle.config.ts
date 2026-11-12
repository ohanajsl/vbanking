import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  verbose: true,
  out: "./drizzle",
  schema: "./src/db/schema.ts",
  dbCredentials: {
    url: (
      globalThis as typeof globalThis & {
        process: { env: Record<string, string | undefined> };
      }
    ).process.env.DB!,
  },
  entities: {
    roles: {
      provider: "supabase"
    }
  }
});
