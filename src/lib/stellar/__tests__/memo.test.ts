import { describe, it, expect } from "vitest";
import { formatMemo, parseMemo, isMergepayMemo } from "../memo";

describe("stellar memo utilities", () => {
  describe("formatMemo", () => {
    it("formats raw expense codes correctly", () => {
      expect(formatMemo("exp123")).toBe("MP:exp123");
    });

    it("preserves existing memo prefix", () => {
      expect(formatMemo("MP:exp123")).toBe("MP:exp123");
    });

    it("handles whitespace trimmed codes", () => {
      expect(formatMemo("  exp456  ")).toBe("MP:exp456");
    });

    it("handles empty string inputs safely", () => {
      expect(formatMemo("")).toBe("MP:");
    });
  });

  describe("parseMemo", () => {
    it("extracts expense code from valid memo", () => {
      expect(parseMemo("MP:exp123")).toBe("exp123");
    });

    it("trims extracted expense codes", () => {
      expect(parseMemo("  MP:abc789   ")).toBe("abc789");
    });

    it("returns null for null, undefined, or non-string inputs", () => {
      expect(parseMemo(null)).toBeNull();
      expect(parseMemo(undefined)).toBeNull();
      expect(parseMemo(123 as unknown as string)).toBeNull();
    });

    it("returns null for memos without the correct prefix", () => {
      expect(parseMemo("NOTMP:exp123")).toBeNull();
      expect(parseMemo("EXP:123")).toBeNull();
    });

    it("returns null for empty codes after prefix", () => {
      expect(parseMemo("MP:")).toBeNull();
      expect(parseMemo("MP:   ")).toBeNull();
    });
  });

  describe("isMergepayMemo", () => {
    it("returns true for valid Mergepay memos", () => {
      expect(isMergepayMemo("MP:code123")).toBe(true);
    });

    it("returns false for invalid or malformed memos", () => {
      expect(isMergepayMemo("random")).toBe(false);
      expect(isMergepayMemo("MP:")).toBe(false);
      expect(isMergepayMemo(null)).toBe(false);
    });
  });
});
