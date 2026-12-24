import { Router } from "express";
import { getLoanDueDateReport } from "../controllers/admin.Controller";
import { requireAdmin } from "../middleware/requireAdmin";

export const adminRouter = Router();

adminRouter.use(requireAdmin);
adminRouter.get("/loans/due-dates", getLoanDueDateReport);
