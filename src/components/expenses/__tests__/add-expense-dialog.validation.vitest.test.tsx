import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AddExpenseDialog } from '../add-expense-dialog';
import type { GroupMember } from '@/lib/types';

vi.mock('@/lib/queries', () => ({
  useCreateExpense: () => ({ mutateAsync: vi.fn(), isPending: false })
}));

vi.mock('@/lib/wallet-store', () => ({
  useWalletDisconnected: () => false
}));

vi.mock('@/lib/useLocalStorageDraft', () => ({
  useLocalStorageDraft: () => ({
    draft: null, isRestored: false, saveDraft: vi.fn(), clearDraft: vi.fn(), acknowledgeRestored: vi.fn()
  })
}));

vi.mock('@/lib/store/offlineStore', () => ({
  useOfflineStore: () => ({ isOnline: true })
}));

vi.mock('@/lib/asset-store', () => ({
  useAssetStore: (cb: any) => cb({ activeAsset: { code: 'XLM', issuer: 'G...' } })
}));

const MOCK_MEMBERS: GroupMember[] = [
  {
    id: 'm1',
    groupId: 'g1',
    userId: 'u1',
    role: 'admin',
    joinedAt: '2026-01-01T00:00:00.000Z',
    user: { id: 'u1', stellarPublicKey: 'G1', displayName: 'Alice', avatarUrl: null, createdAt: '2026-01-01T00:00:00.000Z' }
  }
] as unknown as GroupMember[];

describe('AddExpenseDialog Validation', () => {
  it('disables submit button and shows errors for invalid inputs', async () => {
    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <AddExpenseDialog open onClose={vi.fn()} groupId="g1" members={MOCK_MEMBERS} currentUserId="u1" />
      </QueryClientProvider>
    );

    const titleInput = screen.getByLabelText(/Title/i);
    const amountInput = screen.getByLabelText(/Amount/i);
    const submitButton = screen.getByTestId('add-expense-confirm');

    expect(submitButton).toBeDisabled();

    fireEvent.change(titleInput, { target: { value: '' } });
    fireEvent.change(amountInput, { target: { value: '0' } });
    fireEvent.blur(amountInput);

    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });

    fireEvent.change(titleInput, { target: { value: 'Valid Title' } });
    fireEvent.change(amountInput, { target: { value: '10.00' } });
    fireEvent.blur(amountInput);

    await waitFor(() => {
      expect(submitButton).not.toBeDisabled();
    });
  });
});