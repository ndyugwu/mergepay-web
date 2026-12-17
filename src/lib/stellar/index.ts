import { Asset } from "@stellar/stellar-sdk";

export const SETTLEMENT_MEMO_PREFIX = "MP:";

/**
 * Formats a Stellar memo string given an expense code.
 */
export function formatStellarMemo(expenseCode: string): string {
  const trimmed = expenseCode.trim();
  if (!trimmed) {
    throw new Error("Expense code cannot be empty for Stellar memo formatting.");
  }
  return `${SETTLEMENT_MEMO_PREFIX}${trimmed}`;
}

/**
 * Parses a Stellar memo string to extract the expense code if it matches `MP:<expense_code>`.
 */
export function parseStellarMemo(memoText: string | null | undefined): string | null {
  if (!memoText || typeof memoText !== "string") {
    return null;
  }
  const trimmed = memoText.trim();
  if (!trimmed.startsWith(SETTLEMENT_MEMO_PREFIX)) {
    return null;
  }
  const code = trimmed.slice(SETTLEMENT_MEMO_PREFIX.length).trim();
  return code.length > 0 ? code : null;
}

/**
 * Checks whether a memo text matches the Mergepay expense memo format.
 */
export function isMergepayMemo(memoText: string | null | undefined): boolean {
  return parseStellarMemo(memoText) !== null;
}

/**
 * Formats an asset amount with locale-aware number formatting, handling native XLM and issued trustline assets.
 */
export function formatStellarAssetAmount(
  amount: string | number | null | undefined,
  assetCode: string | null | undefined,
  locale: string = "en-US"
): string {
  if (amount === null || amount === undefined || amount === "") {
    return "—";
  }

  const num = typeof amount === "number" ? amount : Number(amount);
  if (isNaN(num)) {
    return "—";
  }

  const code = (assetCode ?? "XLM").trim().toUpperCase();

  try {
    const formattedNumber = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 7,
    }).format(num);

    return `${formattedNumber} ${code}`;
  } catch {
    return `${num} ${code}`;
  }
}

/**
 * Represents parsed Stellar asset details.
 */
export interface ParsedStellarAsset {
  code: string;
  issuer: string | null;
  isNative: boolean;
}

/**
 * Parses an asset identifier or creates a Stellar SDK Asset object safely.
 */
export function parseStellarAssetDescriptor(
  assetCode: string | null | undefined,
  assetIssuer?: string | null
): ParsedStellarAsset {
  const code = (assetCode ?? "XLM").trim().toUpperCase();
  const issuer = assetIssuer ? assetIssuer.trim() : null;

  if (code === "" || code === "XLM" || !issuer) {
    return {
      code: "XLM",
      issuer: null,
      isNative: true,
    };
  }

  return {
    code,
    issuer,
    isNative: false,
  };
}
