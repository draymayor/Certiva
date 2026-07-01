import type { SupabaseClient } from "@supabase/supabase-js";

// No ambiguous characters: 0 (zero), O (letter O), I (letter I), 1 (one), L (letter L)
const SEGMENT_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateSegment(length: number): string {
  return Array.from(
    { length },
    () => SEGMENT_CHARS[Math.floor(Math.random() * SEGMENT_CHARS.length)]
  ).join("");
}

export async function generateCredentialNumber(
  type: "IRN" | "BRN" | "TMV",
  supabase: SupabaseClient
): Promise<string> {
  let attempts = 0;

  while (attempts < 10) {
    const number = `${type}-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(4)}`;

    const { data } = await supabase
      .from("credentials")
      .select("id")
      .eq("credential_number", number)
      .maybeSingle();

    if (!data) return number;
    attempts++;
  }

  throw new Error("Failed to generate unique credential number");
}
