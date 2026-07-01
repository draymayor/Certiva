"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendApplicationSubmittedEmail, sendResubmissionEmail } from "@/lib/resend/emails";

export type SubmitIrnInput = {
  tempId: string;
  fullName: string;
  dateOfBirth: string;
  country: string;
  phone: string;
  idDocumentType: string;
  idDocumentPath: string;
  selfiePath: string;
};

export async function submitIrnApplicationAction(
  input: SubmitIrnInput
): Promise<
  { success: true; applicationId: string } | { success: false; error: string }
> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return { success: false, error: "You must be signed in to submit an application." };
  }

  const userId = auth.user.id;
  const userEmail = auth.user.email ?? "";

  const admin = createAdminClient();

  // Step A: create the real application row only on final submit.
  const { data: application, error: insertError } = await admin
    .from("applications")
    .insert({
      user_id: userId,
      type: "irn",
      status: "pending",
      payment_status: "unpaid",
      payment_amount: 49.0,
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertError || !application) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  const applicationId = application.id as string;

  // Step B: insert the IRN-specific application data under the real application id.
  const { error: irnError } = await admin.from("irn_applications").insert({
    application_id: applicationId,
    full_name: input.fullName,
    date_of_birth: input.dateOfBirth,
    country: input.country,
    phone: input.phone,
    email: userEmail,
    id_document_type: input.idDocumentType,
    id_document_path: input.idDocumentPath,
    selfie_path: input.selfiePath,
  });

  if (irnError) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Step C: move uploaded files from the tempId storage path to the real application id path.
  const newIdDocumentPath = input.idDocumentPath.replace(
    `/${input.tempId}/`,
    `/${applicationId}/`
  );
  const newSelfiePath = input.selfiePath.replace(`/${input.tempId}/`, `/${applicationId}/`);

  const { error: idMoveError } = await admin.storage
    .from("id-documents")
    .move(input.idDocumentPath, newIdDocumentPath);

  const { error: selfieMoveError } = await admin.storage
    .from("selfies")
    .move(input.selfiePath, newSelfiePath);

  if (!idMoveError && !selfieMoveError) {
    await admin
      .from("irn_applications")
      .update({ id_document_path: newIdDocumentPath, selfie_path: newSelfiePath })
      .eq("application_id", applicationId);
  }

  // Step D
  await admin.from("activity_log").insert({
    application_id: applicationId,
    user_id: userId,
    action: "application_submitted",
    notes: "IRN application submitted by user",
  });

  // Step E
  try {
    await sendApplicationSubmittedEmail(userEmail, input.fullName, "irn", applicationId);
  } catch {
    // Email delivery is best-effort and should never block submission.
  }

  return { success: true, applicationId };
}

export async function resubmitIrnApplicationAction(input: {
  applicationId: string;
  idDocumentPath?: string;
  selfiePath?: string;
}): Promise<{ success: true } | { success: false; error: string }> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  if (!auth.user) {
    return { success: false, error: "You must be signed in to resubmit." };
  }

  const admin = createAdminClient();

  const { data: application } = await admin
    .from("applications")
    .select("id, user_id, status, resubmission_count")
    .eq("id", input.applicationId)
    .single();

  if (!application || application.user_id !== auth.user.id) {
    return { success: false, error: "Application not found." };
  }

  if (application.status !== "more_info_required") {
    return { success: false, error: "This application is not awaiting resubmission." };
  }

  const { data: irnApplication } = await admin
    .from("irn_applications")
    .select("id, full_name, email")
    .eq("application_id", input.applicationId)
    .single();

  const irnUpdate: Record<string, string> = {};
  if (input.idDocumentPath) irnUpdate.id_document_path = input.idDocumentPath;
  if (input.selfiePath) irnUpdate.selfie_path = input.selfiePath;

  if (Object.keys(irnUpdate).length > 0 && irnApplication) {
    await admin
      .from("irn_applications")
      .update(irnUpdate)
      .eq("application_id", input.applicationId);
  }

  const { error: updateError } = await admin
    .from("applications")
    .update({
      status: "pending",
      submitted_at: new Date().toISOString(),
      resubmission_count: (application.resubmission_count ?? 0) + 1,
    })
    .eq("id", input.applicationId);

  if (updateError) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  await admin.from("activity_log").insert({
    application_id: input.applicationId,
    user_id: auth.user.id,
    action: "application_resubmitted",
    notes: "IRN application resubmitted by user",
  });

  if (irnApplication) {
    try {
      await sendResubmissionEmail(
        irnApplication.email,
        irnApplication.full_name,
        input.applicationId,
        "IRN"
      );
    } catch {
      // Email delivery is best-effort.
    }
  }

  return { success: true };
}
