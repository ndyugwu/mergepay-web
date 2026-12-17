import { describe, it, expect } from 'vitest';
import { expenseFormSchema } from '@/lib/validators/expense';

describe('expenseFormSchema', () => {
  it('validates correct form input', () => {
    const validData = {
      title: 'Lunch',
      amount: '10.00',
      assetCode: 'XLM',
      splitType: 'equal',
      shares: [{ userId: 'u1' }],
      payerUserId: 'u1',
    };
    expect(expenseFormSchema.safeParse(validData).success).toBe(true);
  });

  it('invalidates missing title', () => {
    const data = { amount: '10.00', assetCode: 'XLM', splitType: 'equal', shares: [{ userId: 'u1' }], payerUserId: 'u1' };
    expect(expenseFormSchema.safeParse(data).success).toBe(false);
  });

  it('invalidates non-positive amount', () => {
    const data = { title: 'Lunch', amount: '0', assetCode: 'XLM', splitType: 'equal', shares: [{ userId: 'u1' }], payerUserId: 'u1' };
    expect(expenseFormSchema.safeParse(data).success).toBe(false);
  });
});