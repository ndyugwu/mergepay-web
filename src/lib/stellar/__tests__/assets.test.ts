import { describe, it, expect } from "vitest";
import { Asset } from "@stellar/stellar-sdk";
import { getAssetDisplayCode, formatStellarAssetAmount, createStellarAsset } from "../assets";

describe("stellar asset utilities", () => {
  describe("getAssetDisplayCode", () => {
    it("returns upper case asset codes and defaults to XLM", () => {
      expect(getAssetDisplayCode("usdc")).toBe("USDC");
      expect(getAssetDisplayCode("  xlm  ")).toBe("XLM");
      expect(getAssetDisplayCode(null)).toBe("XLM");
      expect(getAssetDisplayCode(undefined)).toBe("XLM");
      expect(getAssetDisplayCode("")).toBe("XLM");
    });
  });

  describe("formatStellarAssetAmount", () => {
    it("formats numeric and string amounts correctly with locale and asset code", () => {
      expect(formatStellarAssetAmount(1234.5, "XLM")).toContain("XLM");
      expect(formatStellarAssetAmount("100.50", "USDC")).toContain("USDC");
    });

    it("handles invalid or missing amounts gracefully", () => {
      expect(formatStellarAssetAmount(null)).toBe("—");
      expect(formatStellarAssetAmount(undefined)).toBe("—");
      expect(formatStellarAssetAmount("invalid")).toBe("—");
    });
  });

  describe("createStellarAsset", () => {
    it("creates native Asset when code is XLM or issuer is missing", () => {
      const nativeAsset = createStellarAsset("XLM");
      expect(nativeAsset.isNative()).toBe(true);

      const noIssuerAsset = createStellarAsset("USDC");
      expect(noIssuerAsset.isNative()).toBe(true);
    });

    it("creates issued Asset when valid code and issuer are supplied", () => {
      const issuerKey = "GAWNUZTVWFEHLB6EGI7XDVJFFUODIPOFHW2A6PIGELHMJE5I2DEDVPKL";
      const issuedAsset = createStellarAsset("USDC", issuerKey);
      expect(issuedAsset.isNative()).toBe(false);
      expect(issuedAsset.getCode()).toBe("USDC");
      expect(issuedAsset.getIssuer()).toBe(issuerKey);
    });
  });
});
