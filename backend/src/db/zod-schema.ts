import { z } from "zod"

export const loanRequestSchema = z.object({
  amount: z.coerce.number("only numbers are allowed").min(100, "at least 100 or more").positive("only positive numbers are allowed").max(100000, "large amount please reduce")
})

export const createComplaintSchema = z.object({
  complaintMessage: z.string("only text is allowed").trim().min(10, "at least 10 characters").max(3000, "too many characters")
})

export const passwordSchema = z.object({
  currentPassword: z.string().trim().min(1, "cannot be empty"),
  newPassword: z.string().trim().min(1, "cannot be empty").max(20, "too many characters please reduce")
})

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required").trim()
})