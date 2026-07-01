"use server";

import { createClient } from "@/lib/supabase/server";

export async function updateProfile(input: {
  userId: string;
  fullName: string;
  phone: string;
  country: string;
  dateOfBirth: string;
}) {
  const supabase = createClient();

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.fullName,
      phone: input.phone,
      country: input.country,
      date_of_birth: input.dateOfBirth || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.userId);

  if (error) {
    return { success: false as const };
  }

  return { success: true as const };
}
