export const CREDENTIAL_TYPE_NAMES: Record<string, string> = {
  IRN: "Identity Reference Number",
  BRN: "Business Reference Number",
  TMV: "Trusted Merchant Verification",
};

export const CREDENTIAL_FORMAT_REGEX = /^(IRN|BRN|TMV)-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

/**
 * Auto-formats raw user input into the credential pattern
 * PREFIX-XXXX-XXXX-XXXX as they type (uppercase, hyphenated, capped length).
 */
export function formatCredentialInput(raw: string): string {
  const clean = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 15);

  if (clean.length <= 3) return clean;

  const prefix = clean.slice(0, 3);
  const rest = clean.slice(3);

  let formatted = `${prefix}-${rest.slice(0, 4)}`;
  if (rest.length > 4) formatted += `-${rest.slice(4, 8)}`;
  if (rest.length > 8) formatted += `-${rest.slice(8, 12)}`;

  return formatted;
}

export function isValidCredentialFormat(value: string): boolean {
  return CREDENTIAL_FORMAT_REGEX.test(value);
}

export function formatMonthYear(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export function formatFullDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

export type VerifyResult =
  | {
      found: true;
      credential_number: string;
      type: "IRN" | "BRN" | "TMV";
      status: string;
      full_name: string | null;
      issued_at: string;
      expires_at: string | null;
    }
  | { found: false; error?: string };
