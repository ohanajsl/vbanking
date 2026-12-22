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

const app: Express = express();
const port = Number(process.env.PORT) || 8000;
app.use(cors({
  origin: ["http://localhost:8081", "http://192.168.1.154:8081"],
  credentials: true,
}))
app.all("/api/auth/{*any}", toNodeHandler(auth));
app.use(json());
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
