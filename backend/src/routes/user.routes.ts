import { Router } from "express";
import { allLoans, createComplaint, getComplaints, getLoanPolicies, getRepayments, getSavings, loanAmount, newLoanRequest, payout, signOut, totalSavings } from "../controllers/loan.Controller";
import { validateBody } from "../middleware/validate";
import { createComplaintSchema, loanRequestSchema } from "../db/zod-schema";

export const userRouter = Router();

userRouter.get("/loan", loanAmount);
userRouter.get("/loans/total", allLoans);
userRouter.post("/loan-request/:id", validateBody(loanRequestSchema), newLoanRequest);
userRouter.get("/repayments/:id", getRepayments);
userRouter.get("/loan-policies", getLoanPolicies);
userRouter.get("/savings/total", totalSavings);
userRouter.get("/savings/:id", getSavings);
userRouter.get("/payout/:id", payout)
userRouter.patch("/complaint/:id", getComplaints);
userRouter.post("/file-complaint/:id", validateBody(createComplaintSchema), createComplaint);
userRouter.post("/sign-out/:id", signOut)
