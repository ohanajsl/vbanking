import { betterAuth } from "better-auth";
import { expo } from "@better-auth/expo";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { db } from "../db/db";
import { account, session, user, verification } from "../db/auth-schema";
import { admin } from "better-auth/plugins"
import "dotenv/config";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:8000",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  socialProviders: googleClientId && googleClientSecret
    ? {
        google: {
          clientId: googleClientId,
          clientSecret: googleClientSecret,
          prompt: "select_account",
        },
      }
    : {},
  plugins: [expo(), admin({ defaultRole: "user" })],
  trustedOrigins: [
    "vbanking://", // expo scheme 
    "http://192.168.1.154:8000", // API URL
    "http://192.168.1.154:8081", // metro bundler / expo web on LAN
    "http://localhost:5000",
    "http://localhost:8081",
    "exp://192.168.1.154:8081", // Expo Go deep link origin
    "exp://localhost:8081",
    "http://192.168.1.154:5000",
    "exp://192.168.1.154:8081",
  ],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    deleteUser: {
      enabled: true
    }
  }
});
