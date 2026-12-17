/**
 * Stellar network asset formatting utilities for native XLM and issued trustline assets.
 */

import { Asset } from "@stellar/stellar-sdk";

/**
 * Get a standardized display code for an asset.
 *
 * @param assetCode - The asset code (e.g. "XLM", "USDC")
 * @returns Upper-case asset code string
 */
export function getAssetDisplayCode(assetCode: string | null | undefined): string {
  if (!assetCode) return "XLM";
  const trimmed = assetCode.trim().toUpperCase();
  return trimmed === "" ? "XLM" : trimmed;
}

/**
 * Format an asset amount with appropriate precision and locale-aware formatting.
 *
 * @param amount - The raw amount string or number
 * @param assetCode - The asset code (defaults to "XLM")
 * @returns Formatted amount text with asset code
 */
export function formatStellarAssetAmount(
  amount: string | number | null | undefined,
  assetCode?: string | null
):
 string {
  if (amount === null || amount === undefined) {
    return "—";
  }

  const numStr = typeof amount === "number" ? amount.toString() : amount.trim();
  if (numStr === "" || isNaN(Number(numStr))) {
    return "—";
  }

  const code = getAssetDisplayCode(assetCode);

  let numericValue = Number(numStr);
  if (isNaN(numericValue)) {
    numericValue = 0;
  }

  try {
    const formattedNumber = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 7,
    }).format(numericValue);

    return `${formattedNumber} ${code}`;
  } catch {
    return `${numStr} ${code}`;
  }
}

/**
 * Creates a Stellar SDK Asset instance from code and issuer.
 *
 * @param assetCode - Asset code (e.g. "USDC")
 * @param issuer - Asset issuer public key (optional for XLM)
 * @returns Stellar SDK Asset instance
 */
export function createStellarAsset(assetCode: string, issuer?: string | null): Asset {
  const code = getAssetDisplayCode(assetCode);
  if (code === "XLM" || !issuer) {
    return Asset.native();
  }
  return new Asset(code, issuer.trim());
}
