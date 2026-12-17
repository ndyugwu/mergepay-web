import { describe, it, expect } from "vitest";
import {
  formatStellarMemo,
  parseStellarMemo,
  isMergepayMemo,
  formatStellarAssetAmount,
  parseStellarAssetDescriptor,
} from "../index";

describe("Stellar Memo Utilities", () => {
  it("formats expense codes into valid MP: memos", () => {
    expect(formatStellarMemo("EXP123")).toBe("MP:EXP123");
    expect(formatStellarMemo("  abc-99  ")).toBe("MP:abc-99");
  });

  it("throws on empty memo code formatting", () => {
    expect(() => formatStellarMemo("")).toThrow();
    expect(() => formatStellarMemo("   ")).toThrow();
  });

  it("parses valid Mergepay memos correctly", () => {
    expect(parseStellarMemo("MP:EXP123")).toBe("EXP123");
    expect(parseStellarMemo("  MP:abc-99  ")).toBe("abc-99");
  });

  it("returns null for malformed or non-Mergepay memos", () => {
    expect(parseStellarMemo("GENERAL PAYMENT")).toBeNull();
    expect(parseStellarMemo("MP:")).toBeNull();
    expect(parseStellarMemo(null)).toBeNull();
    expect(parseStellarMemo(undefined)).toBeNull();
    expect(parseStellarMemo("")).toBeNull();
  });

  it("correctly identifies Mergepay memos", () => {
    expect(isMergepayMemo("MP:TEST")).toBe(true);
    expect(isMergepayMemo("OTHER")).toBe(false);
    expect(isMergepayMemo(null)).toBe(false);
  });
});

describe("Stellar Asset Formatting and Descriptor Utilities", () => {
  it("handles large numeric amounts and specific precisions correctly", () => {
    const formattedLarge = formatStellarAssetAmount("123456789.1234567", "XLM");
    expect(formattedLarge).toContain("XLM");
    
    const formattedDecimal = formatStellarAssetAmount(0.0000001, "USDC");
    expect(formattedDecimal).toContain("USDC");
  });
  it("formats native XLM and issued assets with locale awareness", () => {
    expect(formatStellarAssetAmount("1234.5", "XLM")).toContain("XLM");
    expect(formatStellarAssetAmount(100, "USDC")).toContain("USDC");
    expect(formatStellarAssetAmount(null, "XLM")).toBe("—");
    expect(formatStellarAssetAmount(undefined, "USDC")).toBe("—");
    expect(formatStellarAssetAmount("invalid", "XLM")).toBe("—");
  });

  it("parses asset descriptors for native and issued assets", () => {
    const nativeAsset = parseStellarAssetDescriptor("XLM");
    expect(nativeAsset.isNative).toBe(true);
    expect(nativeAsset.code).toBe("XLM");
    expect(nativeAsset.issuer).toBeNull();

    const issuedAsset = parseStellarAssetDescriptor("USDC", "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
    expect(issuedAsset.isNative).toBe(false);
    expect(issuedAsset.code).toBe("USDC");
    expect(issuedAsset.issuer).toBe("GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
  });
});
