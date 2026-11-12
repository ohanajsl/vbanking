import { Router } from "express";

const userRouter = Router();

userRouter.get("loan");
userRouter.get("loans/:id");
userRouter.post("create-loan/:id");
userRouter.post("loan-request/:id");
userRouter.get("repayments/:id");
userRouter.get("loan-policies");
userRouter.get("savings:/id");
userRouter.get("complaints:/id");
userRouter.post("file-compliant");
