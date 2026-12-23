import "dotenv/config";
import express, {
  json,
  type Express,
  type Request,
  type Response,
} from "express";
import cors from "cors"
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";
import { globalErrorHandler } from "./middleware/errorHandler";
import { userRouter } from "./routes/user.routes";
import { authRouter } from "./routes/auth.routes";
import userStatus from "./middleware/userStatus";
import { maintainLoanRecords } from "./lib/loan-lifecycle";
import { authRatelimiter, globalRateLimiter } from "./middleware/rate-limit";

const app: Express = express();
const port = Number(process.env.PORT) || 8000;
const loanMaintenanceInterval = 60 * 60 * 1000;

async function runLoanMaintenance() {
  try {
    await maintainLoanRecords();
  } catch (error) {
    console.error("Loan maintenance failed", error);
  }
}

void runLoanMaintenance();
setInterval(() => {
  void runLoanMaintenance();
}, loanMaintenanceInterval);

app.use(cors({
  origin(origin, callback) {
    if (!origin) {
      callback(null, true)
      return
    }
    const allowed = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      || /^https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/.test(origin)
      || origin.startsWith("exp://")
    callback(allowed ? null : new Error("origin is not allowed"), allowed ? origin : false)
  },
  credentials: true,
}))
app.all("/api/auth/{*any}", authRatelimiter, toNodeHandler(auth));
app.use(json());
app.use(globalRateLimiter)
app.use(userStatus)
app.use("/api/main", userRouter)
app.use("/api/account", authRouter)

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "backend online" });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "this route does not exist 退" })
})

app.use(globalErrorHandler)
app.listen(port, "0.0.0.0", () => {
  console.log("server up and running. port:", port);
});
