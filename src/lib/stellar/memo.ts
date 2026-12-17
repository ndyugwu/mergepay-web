/**
 * Stellar transaction memo formatting and parsing utilities for Mergepay.
 * Supports the `MP:<code>` format with robust handling of malformed or short inputs.
 */

export const MEMO_PREFIX = "MP:";

/**
 * Format an expense code into a valid Mergepay Stellar memo string.
 *
 * @param expenseCode - The expense or settlement code
 * @returns Formatted memo string (e.g. "MP:abc123xyz")
 */
export function formatMemo(expenseCode: string): string {
  const trimmed = expenseCode.trim();
  if (!trimmed) {
    return `${MEMO_PREFIX}`;
  }
  if (trimmed.startsWith(MEMO_PREFIX)) {
    return trimmed;
  }
  return `${MEMO_PREFIX}${trimmed}`;
}

/**
 * Parse a Stellar memo string to extract the Mergepay expense code.
 *
 * @param memoText - Raw memo string from a transaction
 * @returns Extracted expense code or null if malformed/invalid/empty
 */
export function parseMemo(memoText: string | null | undefined): string | null {
  if (!memoText || typeof memoText !== "string") {
    return null;
  }

  const trimmed = memoText.trim();
  if (!trimmed) {
    return null;
  }

  if (!trimmed.startsWith(MEMO_PREFIX)) {
    return null;
  }

  const code = trimmed.slice(MEMO_PREFIX.length).trim();
  if (!code) {
    return null;
  }

  return code;
}

/**
 * Check if a memo string is a valid Mergepay expense memo.
 *
 * @param memoText - Raw memo string
 * @returns boolean indicating validity
 */
export function isMergepayMemo(memoText: string | null | undefined): boolean {
  return parseMemo(memoText) !== null;
}
