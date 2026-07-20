import { describe, expect, it } from "vitest";
import { getCountryName, isKnownCountryCode } from "../src/countries";
import { KNOWN_COUNTRY_CODES } from "../src/validation";

describe("getCountryName", () => {
  it("returns an English name for a known code", () => {
    expect(getCountryName("US")).toBe("United States");
    expect(getCountryName("GB")).toBe("United Kingdom");
  });

  it("returns a label for invalid region codes", () => {
    expect(getCountryName("ZZ")).toBe("Unknown Region");
  });
});

describe("isKnownCountryCode", () => {
  it("checks membership in the known code set", () => {
    expect(isKnownCountryCode("US", KNOWN_COUNTRY_CODES)).toBe(true);
    expect(isKnownCountryCode("ZZ", KNOWN_COUNTRY_CODES)).toBe(false);
  });
});
