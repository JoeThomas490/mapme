import { describe, expect, it } from "vitest";
import {
  applyVisitedCodeValidation,
  KNOWN_COUNTRY_CODES,
  normalizeVisitedCodes,
  parseVisitedAttribute,
  validateVisitedCodes,
} from "../src/validation";

describe("parseVisitedAttribute", () => {
  it("parses a JSON array attribute", () => {
    expect(parseVisitedAttribute('["us", "gb"]')).toEqual(new Set(["US", "GB"]));
  });

  it("returns an empty set for invalid JSON", () => {
    expect(parseVisitedAttribute("not-json")).toEqual(new Set());
  });

  it("returns an empty set for null", () => {
    expect(parseVisitedAttribute(null)).toEqual(new Set());
  });
});

describe("normalizeVisitedCodes", () => {
  it("normalizes and deduplicates codes", () => {
    expect(normalizeVisitedCodes([" us ", "US", "gb"])).toEqual(
      new Set(["US", "GB"])
    );
  });

  it("returns an empty set for non-arrays", () => {
    expect(normalizeVisitedCodes("US")).toEqual(new Set());
  });
});

describe("validateVisitedCodes", () => {
  it("separates valid, unknown, and invalid codes", () => {
    const result = validateVisitedCodes(["US", "ZZ", "USA", "GB"], new Set(["US", "GB"]));

    expect(result.valid).toEqual(["US", "GB"]);
    expect(result.unknown).toEqual(["ZZ"]);
    expect(result.invalid).toEqual(["USA"]);
  });
});

describe("applyVisitedCodeValidation", () => {
  it("keeps only known valid codes", () => {
    const result = applyVisitedCodeValidation(new Set(["US", "ZZ", "USA"]));

    expect(result).toEqual(new Set(["US"]));
  });
});

describe("KNOWN_COUNTRY_CODES", () => {
  it("includes common countries from map data", () => {
    expect(KNOWN_COUNTRY_CODES.has("US")).toBe(true);
    expect(KNOWN_COUNTRY_CODES.has("GB")).toBe(true);
    expect(KNOWN_COUNTRY_CODES.size).toBeGreaterThan(200);
  });
});
