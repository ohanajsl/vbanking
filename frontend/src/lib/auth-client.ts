import { createAuthClient } from "better-auth/react";
import { expoClient } from "@better-auth/expo/client";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const baseURL =
  Platform.OS === "web" && __DEV__
    ? "http://localhost:8000"
    : process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";

export const authClient = createAuthClient({
  baseURL,
  plugins: [
    expoClient({
      scheme: "vbanking",
      storagePrefix: "vbanking",
      storage: SecureStore,
    }),
  ],
});
