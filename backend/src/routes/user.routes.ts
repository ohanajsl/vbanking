import { Router } from "express";
import { allLoans, cancelLoanRequest, createComplaint, getComplaints, getLoanPolicies, getRepayments, getSavings, loanAmount, newLoanRequest, payout, signOut, totalSavings } from "../controllers/loan.Controller";
import { validateBody } from "../middleware/validate";
import { createComplaintSchema, loanRequestSchema } from "../db/zod-schema";

export const userRouter = Router();

userRouter.get("/loan", loanAmount);
userRouter.get("/loans/total", allLoans);
userRouter.post("/loan-request", validateBody(loanRequestSchema), newLoanRequest);
userRouter.patch("/cancel-loan", cancelLoanRequest)
userRouter.get("/repayments", getRepayments);
userRouter.get("/loan-policies", getLoanPolicies);
userRouter.get("/savings/total", totalSavings);
userRouter.get("/savings", getSavings);
userRouter.get("/payout", payout)
userRouter.get("/complaint", getComplaints);
userRouter.post("/file-complaint/:id", validateBody(createComplaintSchema), createComplaint);
userRouter.post("/sign-out", signOut)
