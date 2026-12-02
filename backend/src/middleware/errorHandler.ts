import type { Request, Response, NextFunction } from "express"

export const globalErrorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error({
    method: req.method,
    path: req.originalUrl,
    errorName: err.name,
    errorMessage: err.message,
    stack: err.stack
  })

  if (res.headersSent) {
    next(err)
    return
  }

  res.status(500).json({
    success: false,
    message: "Internal server error"
  })
}