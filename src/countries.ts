let displayNames: Intl.DisplayNames | null = null;

export function getCountryName(code: string): string {
  try {
    displayNames ??= new Intl.DisplayNames(["en"], { type: "region" });
    return displayNames.of(code) ?? code;
  } catch {
    return code;
  }
}

export function isKnownCountryCode(
  code: string,
  knownCodes: ReadonlySet<string>
): boolean {
  return knownCodes.has(code);
}
