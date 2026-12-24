import { DeviceEventEmitter, Platform } from "react-native";
import { API_BASE_URL } from "@/lib/api-url";
import { authClient } from "@/lib/auth-client";
import { notifyRateLimit } from "@/lib/rate-limit";

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (Platform.OS !== "web") {
    const cookie = await authClient.getCookie();
    if (cookie) {
      headers.set("cookie", cookie);
    }
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      credentials: Platform.OS === "web" ? "include" : "omit",
      headers,
    }
  )
  const result: unknown = await response.json()
  const body = asRecord(result);
  if (!response.ok) {
    if (response.status === 429) {
      const retryAfter = Number(
        body?.retry ??
          body?.retryAfterSeconds ??
          response.headers.get("Retry-After") ??
          180,
      );
      notifyRateLimit(
        typeof body?.message === "string"
          ? body.message
          : "Too many requests. Please wait before trying again.",
        retryAfter,
      );
    }
    if (response.status === 401 || response.status === 403) {
      DeviceEventEmitter.emit("vbanking:auth-access-blocked", {
        status: response.status,
        message:
          (typeof body?.message === "string" && body.message) ||
          "Your session is no longer available.",
      });
    }
    throw new Error(
      (typeof body?.message === "string" && body.message) ||
        `something went wrong fetching ${endpoint} resource`,
    )
  }
  return result as T
}