import { Platform } from "react-native";

export const API_BASE_URL =
  Platform.OS === "web" && __DEV__
    ? "http://localhost:8000"
    : process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";
