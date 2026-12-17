/**
 * Expense creation and split validation schemas.
 * Enforces valid amounts, participant allocations, and required metadata.
 */
import { z } from "zod";

export const expenseCreationSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional(),
  amount: z.string().refine((val) => parseFloat(val) > 0, "Amount must be greater than 0"),
  assetCode: z.string().min(1, "Asset is required"),
  assetIssuer: z.string().nullable().optional(),
  splitType: z.enum(["equal", "custom", "percentage"]),
  shares: z.array(z.any()),
  payerUserId: z.string().min(1, "Payer is required"),
  memo: z.string().nullable().optional(),
  receiptUrl: z.string().nullable().optional(),
});

export const expenseShareSchema = z.object({
  userId: z.string().min(1, "Participant is required"),
  shareAmount: z.string().refine((val) => val === "" || parseFloat(val) >= 0, "Amount cannot be negative").optional(),
  percent: z.string().refine((val) => val === "" || parseFloat(val) >= 0, "Percentage cannot be negative").optional(),
});

export const expenseFormSchema = z.object({
  title: z.string().trim().min(1, "Description is required"),
  amount: z.string().refine((val) => parseFloat(val) > 0, "Amount must be greater than 0"),
  assetCode: z.string().min(1, "Asset is required"),
  splitType: z.enum(["equal", "custom", "percentage"]),
  shares: z.array(expenseShareSchema).min(1, "At least one participant is required").refine((shares) => {
    const total = shares.reduce((acc, share) => acc + parseFloat(share.shareAmount || "0"), 0);
    return total > 0;
  }, "Total shared amount must be greater than 0"),
  payerUserId: z.string().min(1, "Payer is required"),
  description: z.string().optional(),
  memo: z.string().optional(),
  receiptUrl: z.string().nullable().optional(),
  assetIssuer: z.string().optional(),
});

export type ExpenseFormValues = z.infer<typeof expenseFormSchema>;