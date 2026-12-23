import { Router } from "express"
import { validateBody } from "../middleware/validate";
import { deleteAccountSchema, passwordSchema } from "../db/zod-schema";
import { changePassword, deleteAccount } from "../controllers/account.Controller";

export const authRouter = Router()

authRouter.delete("/delete-account", validateBody(deleteAccountSchema), deleteAccount)
authRouter.patch("/password", validateBody(passwordSchema), changePassword)