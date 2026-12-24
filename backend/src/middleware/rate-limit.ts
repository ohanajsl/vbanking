import { isAllowedOrigin } from "../lib/cors";

interface RateLimitPolicy {
  bucket: "auth" | "global";
  limit: number;
  windowMs: number;
  error: string;
  message: string;
}

const globalPolicy: RateLimitPolicy = {
  bucket: "global",
  limit: 50,
  windowMs: 180_000,
  error: "too many requests",
  message:
    "you have sent too many request which has overloaded the server, please wait a bit and try again",
};

const authPolicy: RateLimitPolicy = {
  bucket: "auth",
  limit: 5,
  windowMs: 60_000,
  error: "too many authentication requests",
  message: "you have tried to login/sign up multiple times, please wait bit",
};

function policyForRequest(request: Request): RateLimitPolicy | null {
  if (request.method === "OPTIONS") {
    return null;
  }

  const pathname = new URL(request.url).pathname;
  const isAuthPath =
    pathname === "/api/auth" || pathname.startsWith("/api/auth/");
  if (isAuthPath) {
    return request.method === "POST" ? authPolicy : null;
  }

  return globalPolicy;
}

function rateLimitResponse(
  request: Request,
  policy: RateLimitPolicy,
  retryAfterSeconds: number,
) {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Retry-After": String(retryAfterSeconds),
  });
  const origin = request.headers.get("Origin");
  if (origin && isAllowedOrigin(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Expose-Headers", "Retry-After");
    headers.set("Vary", "Origin");
  }

  return new Response(
    JSON.stringify({
      status: 429,
      error: policy.error,
      message: policy.message,
      retry: retryAfterSeconds,
      retryAfterSeconds,
    }),
    { status: 429, headers },
  );
}

export async function cloudflareRateLimit(
  request: Request,
  env: Cloudflare.Env,
): Promise<Response | null> {
  const policy = policyForRequest(request);
  if (!policy) {
    return null;
  }

  const clientIp = request.headers.get("CF-Connecting-IP")?.trim();
  if (!clientIp) {
    throw new Error("Cloudflare did not provide the client IP address");
  }

  const limiter = env.RATE_LIMITER.getByName(`${policy.bucket}:${clientIp}`);
  const result = await limiter.check(policy.limit, policy.windowMs);
  return result.allowed
    ? null
    : rateLimitResponse(request, policy, result.retryAfterSeconds);
}
