import assert from "node:assert/strict";
import { test } from "node:test";
import { cloudflareRateLimit } from "./rate-limit";

function mockEnv(
  result: { allowed: boolean; retryAfterSeconds: number },
  calls: Array<{ name: string; limit: number; windowMs: number }>,
): Cloudflare.Env {
  return {
    RATE_LIMITER: {
      getByName(name: string) {
        return {
          async check(limit: number, windowMs: number) {
            calls.push({ name, limit, windowMs });
            return result;
          },
        };
      },
    },
  } as unknown as Cloudflare.Env;
}

test("global rate limits return a CORS-readable 429 with Retry-After", async () => {
  const calls: Array<{ name: string; limit: number; windowMs: number }> = [];
  const response = await cloudflareRateLimit(
    new Request("https://api.example/api/main/loans", {
      headers: {
        "CF-Connecting-IP": "203.0.113.8",
        Origin: "http://localhost:8081",
      },
    }),
    mockEnv({ allowed: false, retryAfterSeconds: 42 }, calls),
  );

  assert.deepEqual(calls, [
    { name: "global:203.0.113.8", limit: 50, windowMs: 180_000 },
  ]);
  assert.ok(response);
  assert.equal(response.status, 429);
  assert.equal(response.headers.get("Retry-After"), "42");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), "http://localhost:8081");
  assert.equal(response.headers.get("Access-Control-Expose-Headers"), "Retry-After");
  assert.deepEqual(await response.json(), {
    status: 429,
    error: "too many requests",
    message:
      "you have sent too many request which has overloaded the server, please wait a bit and try again",
    retry: 42,
    retryAfterSeconds: 42,
  });
});

test("POST requests to the auth API use a separate authentication bucket", async () => {
  const calls: Array<{ name: string; limit: number; windowMs: number }> = [];
  const response = await cloudflareRateLimit(
    new Request("https://api.example/api/auth/sign-in/email", {
      method: "POST",
      headers: { "CF-Connecting-IP": "203.0.113.8" },
    }),
    mockEnv({ allowed: true, retryAfterSeconds: 0 }, calls),
  );

  assert.deepEqual(calls, [
    { name: "auth:203.0.113.8", limit: 5, windowMs: 60_000 },
  ]);
  assert.equal(response, null);
});

test("auth non-POST requests and CORS preflights are not rate limited", async () => {
  const calls: Array<{ name: string; limit: number; windowMs: number }> = [];
  const env = mockEnv({ allowed: false, retryAfterSeconds: 10 }, calls);

  assert.equal(
    await cloudflareRateLimit(
      new Request("https://api.example/api/auth/session"),
      env,
    ),
    null,
  );
  assert.equal(
    await cloudflareRateLimit(
      new Request("https://api.example/api/main/loans", { method: "OPTIONS" }),
      env,
    ),
    null,
  );
  assert.deepEqual(calls, []);
});
