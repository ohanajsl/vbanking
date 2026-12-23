import { Router } from "express";
import { allLoans, cancelLoanRequest, createComplaint, getComplaints, getGroupStatistics, getLoanPolicies, getLoanRequest, getRepayments, getSavings, getDashboardSummary, loanAmount, newLoanRequest, payout, signOut, totalSavings } from "../controllers/loan.Controller";
import { validateBody } from "../middleware/validate";
import { createComplaintSchema, loanRequestSchema } from "../db/zod-schema";

export const userRouter = Router();

userRouter.get("/loan", loanAmount);
userRouter.get("/loans/total", allLoans);
userRouter.get("/loan-request", getLoanRequest);
userRouter.post("/loan-request", validateBody(loanRequestSchema), newLoanRequest);
userRouter.patch("/cancel-loan", cancelLoanRequest)
userRouter.get("/repayments", getRepayments);
userRouter.get("/loan-policies", getLoanPolicies);
userRouter.get("/savings/total", totalSavings);
userRouter.get("/savings", getSavings);
userRouter.get("/payout", payout)
userRouter.get("/dashboard-summary", getDashboardSummary)
userRouter.get("/statistics", getGroupStatistics)
userRouter.get("/complaint", getComplaints);
userRouter.post("/file-complaint", validateBody(createComplaintSchema), createComplaint);
userRouter.post("/sign-out", signOut)
