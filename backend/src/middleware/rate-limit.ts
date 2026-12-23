import { rateLimit } from "express-rate-limit";

export const globalRateLimiter = rateLimit({
  windowMs: 180 * 1000,
  limit: 50,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res, _next, options) => {
    const retryAfterSeconds = Math.ceil(options.windowMs / 1000)
    res.set("Retry-After", String(retryAfterSeconds))
    res.status(options.statusCode).json({
      status: 429,
      error: "too many requests",
      message: "you have sent too many request which has overloaded the server, please wait a bit and try again",
      retry: retryAfterSeconds
    })
  }
})

export const authRatelimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skip: (req) => req.method !== "POST",
  handler: (req, res, _next, options) => {
    const retryAfterSeconds = Math.ceil(options.windowMs / 1000)
    res.set("Retry-After", String(retryAfterSeconds))
    res.status(options.statusCode).json({
      status: 429,
      error: "too many authentication requests",
      message: "you have tried to login/sign up multiple times, please wait bit",
      retry: retryAfterSeconds
    })
  }
})