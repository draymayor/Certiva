"use server";

import { createClient } from "@/lib/supabase/server";
import { sendWelcomeEmail } from "@/lib/resend/emails";

export async function completeRegistration(input: {
  userId: string;
  email: string;
  fullName: string;
  country: string;
}) {
  const supabase = createClient();

  try {
    await supabase
      .from("profiles")
      .update({
        full_name: input.fullName,
        country: input.country,
      })
      .eq("id", input.userId);
  } catch {
    // Profile row may not exist yet if the trigger hasn't run — non-fatal.
  }

  try {
    await sendWelcomeEmail(input.email, input.fullName);
  } catch {
    // Email delivery is best-effort and should never block account creation.
  }
}
