export type RateLimitNotice = {
  message: string;
  retryAfterSeconds: number;
  retryAt: number;
};

let currentNotice: RateLimitNotice | null = null;
const listeners = new Set<() => void>();

export function subscribeToRateLimit(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getRateLimitNotice() {
  return currentNotice;
}

export function dismissRateLimitNotice() {
  currentNotice = null;
  listeners.forEach((listener) => listener());
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function retrySeconds(value: unknown, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.ceil(parsed)
    : fallback;
}

export function notifyRateLimit(message: string, retryAfterSeconds: number) {
  const seconds = retrySeconds(retryAfterSeconds, 60);
  const retryAt = Math.max(
    currentNotice?.retryAt ?? 0,
    Date.now() + seconds * 1000,
  );
  currentNotice = {
    message,
    retryAt,
    retryAfterSeconds: Math.ceil((retryAt - Date.now()) / 1000),
  };
  listeners.forEach((listener) => listener());
}

export function notifyRateLimitError(error: unknown, fallbackSeconds = 60) {
  const details = asRecord(error);
  const nestedError = asRecord(details?.error);
  const response = asRecord(details?.response ?? nestedError?.response);
  const body = asRecord(
    details?.body ??
      details?.data ??
      response?.body ??
      response?.data ??
      nestedError?.body ??
      nestedError?.data,
  );
  const status = Number(
    details?.statusCode ??
      details?.status ??
      response?.statusCode ??
      response?.status ??
      nestedError?.statusCode ??
      nestedError?.status ??
      body?.status,
  );
  if (status !== 429) {
    return false;
  }

  const headers = (details?.headers ?? response?.headers ?? nestedError?.headers) as
    | { get?: (name: string) => string | null }
    | undefined;
  const message =
    (typeof body?.message === "string" && body.message) ||
    (typeof nestedError?.message === "string" && nestedError.message) ||
    (typeof details?.message === "string" && details.message) ||
    "Too many requests. Please wait before trying again.";
  const retry =
    body?.retry ??
    body?.retryAfterSeconds ??
    details?.retry ??
    details?.retryAfterSeconds ??
    nestedError?.retry ??
    headers?.get?.("Retry-After");

  notifyRateLimit(message, retrySeconds(retry, fallbackSeconds));
  return true;
}
