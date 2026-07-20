import { countryPaths } from "./map-data";

export const KNOWN_COUNTRY_CODES = new Set(
  countryPaths.map((country) => country.code)
);

const ISO_ALPHA2_PATTERN = /^[A-Z]{2}$/;

export interface VisitedCodesValidation {
  valid: string[];
  unknown: string[];
  invalid: string[];
}

export function parseVisitedAttribute(value: string | null): Set<string> {
  if (!value) return new Set();

  try {
    const parsed: unknown = JSON.parse(value);
    return normalizeVisitedCodes(parsed);
  } catch {
    return new Set();
  }
}

export function normalizeVisitedCodes(codes: unknown): Set<string> {
  if (!Array.isArray(codes)) return new Set();

  return new Set(
    codes
      .map((code) => String(code).trim().toUpperCase())
      .filter(Boolean)
  );
}

export function validateVisitedCodes(
  codes: Iterable<string>,
  knownCodes: ReadonlySet<string> = KNOWN_COUNTRY_CODES
): VisitedCodesValidation {
  const valid: string[] = [];
  const unknown: string[] = [];
  const invalid: string[] = [];

  for (const rawCode of codes) {
    const code = rawCode.trim().toUpperCase();

    if (!ISO_ALPHA2_PATTERN.test(code)) {
      invalid.push(rawCode);
      continue;
    }

    if (knownCodes.has(code)) {
      valid.push(code);
    } else {
      unknown.push(code);
    }
  }

  return { valid, unknown, invalid };
}

export function warnUnknownVisitedCodes(unknown: string[]): void {
  for (const code of unknown) {
    console.warn(`[mapme] Unknown country code: "${code}"`);
  }
}

export function warnInvalidVisitedCodes(invalid: string[]): void {
  for (const code of invalid) {
    console.warn(
      `[mapme] Invalid country code: "${code}" (expected ISO 3166-1 alpha-2)`
    );
  }
}

export function applyVisitedCodeValidation(codes: Set<string>): Set<string> {
  const { valid, unknown, invalid } = validateVisitedCodes(codes);
  warnUnknownVisitedCodes(unknown);
  warnInvalidVisitedCodes(invalid);
  return new Set(valid);
}
