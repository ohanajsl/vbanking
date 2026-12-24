import { DurableObject } from "cloudflare:workers";

interface RateLimitState {
  count: number;
  resetAt: number;
}

interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export class RateLimiter extends DurableObject<Cloudflare.Env> {
  async check(limit: number, windowMs: number): Promise<RateLimitResult> {
    if (!Number.isInteger(limit) || limit < 1 || !Number.isFinite(windowMs) || windowMs < 1) {
      throw new RangeError("Rate limit and window must be positive values");
    }

    return this.ctx.storage.transaction(async (storage) => {
      const current = await storage.get<RateLimitState>("window");
      const now = Date.now();
      if (!current || current.resetAt <= now) {
        const resetAt = now + windowMs;
        await storage.put("window", { count: 1, resetAt });
        await storage.setAlarm(resetAt);
        return { allowed: true, retryAfterSeconds: 0 };
      }

      if (current.count >= limit) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
        };
      }

      await storage.put("window", {
        ...current,
        count: current.count + 1,
      });
      return { allowed: true, retryAfterSeconds: 0 };
    });
  }

  async alarm() {
    await this.ctx.storage.transaction(async (storage) => {
      const current = await storage.get<RateLimitState>("window");
      if (current && current.resetAt <= Date.now()) {
        await storage.delete("window");
      } else if (current) {
        await storage.setAlarm(current.resetAt);
      }
    });
  }
}