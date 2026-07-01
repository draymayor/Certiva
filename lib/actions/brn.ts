"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendApplicationSubmittedEmail } from "@/lib/resend/emails";
import type { IRNStatus } from "@/lib/utils/prerequisites";

export type SubmitBRNInput = {
  // IRN fields — only required when irnStatus !== "active"
  fullName?: string;
  dateOfBirth?: string;
  country?: string;
  phone?: string;
  idDocumentType?: string;
  idDocumentPath?: string;
  selfiePath?: string;

  // BRN fields — always required (businessWebsite/ownershipDocumentPath optional)
  businessName: string;
  businessType: string;
  registrationCountry: string;
  registrationNumber: string;
  businessEmail: string;
  businessPhone: string;
  businessWebsite: string;
  ownerFullName: string;
  registrationDocumentPath: string;
  ownershipDocumentPath: string | null;
};

export async function submitBRNApplication(
  formData: SubmitBRNInput,
  irnStatus: IRNStatus,
  userId: string,
  userEmail: string,
  tempId: string
): Promise<
  { success: true; applicationId: string } | { success: false; error: string }
> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();

  // Every server action verifies auth.uid() against the row owner before any write.
  if (!auth.user || auth.user.id !== userId) {
    return { success: false, error: "You must be signed in to submit an application." };
  }

  const verifiedUserId = auth.user.id;
  const verifiedEmail = auth.user.email ?? userEmail;

  const admin = createAdminClient();

  // Step A: create the real BRN application row only on final submit.
  const { data: application, error: insertError } = await admin
    .from("applications")
    .insert({
      user_id: verifiedUserId,
      type: "brn",
      status: "pending",
      payment_status: "unpaid",
      payment_amount: 99.0,
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertError || !application) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  const applicationId = application.id as string;

  // Step B: if the applicant doesn't already hold an IRN, the IRN application
  // data is collected and stored against this same application row.
  if (irnStatus !== "active") {
    const { error: irnError } = await admin.from("irn_applications").insert({
      application_id: applicationId,
      full_name: formData.fullName,
      date_of_birth: formData.dateOfBirth,
      country: formData.country,
      phone: formData.phone,
      email: verifiedEmail,
      id_document_type: formData.idDocumentType,
      id_document_path: formData.idDocumentPath,
      selfie_path: formData.selfiePath,
    });

    if (irnError) {
      return { success: false, error: "Something went wrong. Please try again." };
    }
  }

  // Step C: insert the BRN-specific application data.
  const { error: brnError } = await admin.from("brn_applications").insert({
    application_id: applicationId,
    business_name: formData.businessName,
    business_type: formData.businessType,
    registration_country: formData.registrationCountry,
    registration_number: formData.registrationNumber,
    business_email: formData.businessEmail,
    business_phone: formData.businessPhone,
    business_website: formData.businessWebsite || null,
    owner_full_name: formData.ownerFullName,
    registration_document_path: formData.registrationDocumentPath,
    ownership_document_path: formData.ownershipDocumentPath || null,
  });

  if (brnError) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Step D: move uploaded files from the tempId storage path to the real application id path.
  const moveToRealPath = (path: string) => path.replace(`/${tempId}/`, `/${applicationId}/`);

  const newRegistrationDocPath = moveToRealPath(formData.registrationDocumentPath);
  const { error: regMoveError } = await admin.storage
    .from("business-docs")
    .move(formData.registrationDocumentPath, newRegistrationDocPath);

  let newOwnershipDocPath: string | null = null;
  let ownershipMoveError: unknown = null;
  if (formData.ownershipDocumentPath) {
    newOwnershipDocPath = moveToRealPath(formData.ownershipDocumentPath);
    const { error } = await admin.storage
      .from("business-docs")
      .move(formData.ownershipDocumentPath, newOwnershipDocPath);
    ownershipMoveError = error;
  }

  const brnPathUpdate: Record<string, string> = {};
  if (!regMoveError) brnPathUpdate.registration_document_path = newRegistrationDocPath;
  if (newOwnershipDocPath && !ownershipMoveError) {
    brnPathUpdate.ownership_document_path = newOwnershipDocPath;
  }
  if (Object.keys(brnPathUpdate).length > 0) {
    await admin
      .from("brn_applications")
      .update(brnPathUpdate)
      .eq("application_id", applicationId);
  }

  if (irnStatus !== "active" && formData.idDocumentPath && formData.selfiePath) {
    const newIdDocumentPath = moveToRealPath(formData.idDocumentPath);
    const newSelfiePath = moveToRealPath(formData.selfiePath);

    const { error: idMoveError } = await admin.storage
      .from("id-documents")
      .move(formData.idDocumentPath, newIdDocumentPath);

    const { error: selfieMoveError } = await admin.storage
      .from("selfies")
      .move(formData.selfiePath, newSelfiePath);

    if (!idMoveError && !selfieMoveError) {
      await admin
        .from("irn_applications")
        .update({ id_document_path: newIdDocumentPath, selfie_path: newSelfiePath })
        .eq("application_id", applicationId);
    }
  }

  // Step E
  await admin.from("activity_log").insert({
    application_id: applicationId,
    user_id: verifiedUserId,
    action: "application_submitted",
    notes: `BRN application submitted. IRN status: ${irnStatus}`,
  });

  // Step F
  try {
    await sendApplicationSubmittedEmail(verifiedEmail, formData.ownerFullName, "brn", applicationId);
  } catch {
    // Email delivery is best-effort and should never block submission.
  }

  // Step G (clearing localStorage) happens client-side after this resolves.

  return { success: true, applicationId };
}
