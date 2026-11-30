import "dotenv/config";
import express, {
  json,
  type Express,
  type Request,
  type Response,
} from "express";
import { auth } from "./lib/auth";
import { toNodeHandler } from "better-auth/node";

const app: Express = express();
const port = Number(process.env.PORT) || 8000;
app.all("/api/auth/{*any}", toNodeHandler(auth));
app.use(json());

app.get("/", (req: Request, res: Response) => {
  res.send("backend online");
});

app.listen(port, "0.0.0.0", () => {
  console.log("server up and running. port:", port);
});
