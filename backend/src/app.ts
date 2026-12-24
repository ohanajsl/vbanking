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
import { adminRouter } from "./routes/admin.routes";
import { userRouter } from "./routes/user.routes";
import { authRouter } from "./routes/auth.routes";
import userStatus from "./middleware/userStatus";
import { isAllowedOrigin } from "./lib/cors";

const app: Express = express();

app.use(cors({
  origin(origin, callback) {
    if (!origin) {
      callback(null, true)
      return
    }
    const allowed = isAllowedOrigin(origin)
    callback(allowed ? null : new Error("origin is not allowed"), allowed ? origin : false)
  },
  credentials: true,
}))
app.all("/api/auth/{*any}", toNodeHandler(auth));
app.use(json());
app.use(userStatus)
app.use("/api/admin", adminRouter)
app.use("/api/main", userRouter)
app.use("/api/account", authRouter)

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "backend online" });
});

app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "this route does not exist 退" })
})

app.use(globalErrorHandler)
export default app
