import { describe, it, expect } from "vitest";
import { expenseFormSchema, createExpenseFormSchema } from "../expense";

describe("Expense Creation Zod Schema", () => {
  const validBase = {
    title: "Team Dinner",
    description: "Pizza and drinks",
    amount: "50.00",
    assetCode: "XLM",
    assetIssuer: null,
    splitType: "equal" as const,
    shares: [
      { userId: "user-alice" },
      { userId: "user-bob" },
    ],
    payerUserId: "user-alice",
  };

  it("validates a correct expense form successfully", () => {
    const schema = createExpenseFormSchema({
      memberIds: ["user-alice", "user-bob"],
    });
    const result = schema.safeParse(validBase);
    expect(result.success).toBe(true);
  });

  it("rejects amounts <= 0", () => {
    const schema = createExpenseFormSchema({
      memberIds: ["user-alice", "user-bob"],
    });
    const resZero = schema.safeParse({ ...validBase, amount: "0" });
    expect(resZero.success).toBe(false);

    const resNegative = schema.safeParse({ ...validBase, amount: "-10.00" });
    expect(resNegative.success).toBe(false);
  });

  it("requires a non-empty description or handles optional rules correctly", () => {
    const schema = createExpenseFormSchema({
      memberIds: ["user-alice", "user-bob"],
    });
    const resEmptyDesc = schema.safeParse({ ...validBase, description: "   " });
    expect(resEmptyDesc.success).toBe(false);

    const resMissingTitle = schema.safeParse({ ...validBase, title: "" });
    expect(resMissingTitle.success).toBe(false);
  });

  it("validates participant splits properly for custom amounts", () => {
    const schema = createExpenseFormSchema({
      memberIds: ["user-alice", "user-bob"],
    });
    const customInvalid = schema.safeParse({
      ...validBase,
      splitType: "custom",
      shares: [
        { userId: "user-alice", amount: "20.00" },
        { userId: "user-bob", amount: "20.00" },
      ],
    });
    // Total is 50.00, but sum is 40.00
    expect(customInvalid.success).toBe(false);

    const customValid = schema.safeParse({
      ...validBase,
      splitType: "custom",
      shares: [
        { userId: "user-alice", amount: "25.00" },
        { userId: "user-bob", amount: "25.00" },
      ],
    });
    expect(customValid.success).toBe(true);
  });
});
