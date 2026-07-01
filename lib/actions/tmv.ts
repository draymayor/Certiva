"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendApplicationSubmittedEmail } from "@/lib/resend/emails";
import type { IRNStatus, BRNStatus } from "@/lib/utils/prerequisites";

export type SubmitTMVInput = {
  // IRN fields — only required when irnStatus !== "active"
  fullName?: string;
  dateOfBirth?: string;
  country?: string;
  phone?: string;
  idDocumentType?: string;
  idDocumentPath?: string;
  selfiePath?: string;

  // BRN fields — only required when brnStatus !== "active"
  businessName?: string;
  businessType?: string;
  registrationCountry?: string;
  registrationNumber?: string;
  businessEmail?: string;
  businessPhone?: string;
  businessWebsite?: string;
  ownerFullName?: string;
  registrationDocumentPath?: string;
  ownershipDocumentPath?: string | null;

  // TMV fields — always required (taxDocumentPath optional)
  tradingName: string;
  productType: string;
  salesChannel: string;
  businessAddress: string;
  addressProofPath: string;
  bankStatementPath: string;
  taxDocumentPath: string | null;
};

export async function submitTMVApplication(
  formData: SubmitTMVInput,
  irnStatus: IRNStatus,
  brnStatus: BRNStatus,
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

  const includesIRN = irnStatus !== "active";
  const includesBRN = brnStatus !== "active";

  const admin = createAdminClient();

  // Step A: create the real TMV application row only on final submit.
  const { data: application, error: insertError } = await admin
    .from("applications")
    .insert({
      user_id: verifiedUserId,
      type: "tmv",
      status: "pending",
      payment_status: "unpaid",
      payment_amount: 119.0,
      submitted_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertError || !application) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  const applicationId = application.id as string;

  // Step B: if the applicant doesn't already hold an IRN, that data rides
  // along on this same application row.
  if (includesIRN) {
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

  // Step C: if the applicant doesn't already hold a BRN, that data rides
  // along on this same application row.
  if (includesBRN) {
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
  }

  // Step D: insert the TMV-specific application data.
  const { error: tmvError } = await admin.from("tmv_applications").insert({
    application_id: applicationId,
    trading_name: formData.tradingName || null,
    product_type: formData.productType,
    sales_channel: formData.salesChannel,
    business_address: formData.businessAddress,
    address_proof_path: formData.addressProofPath,
    bank_statement_path: formData.bankStatementPath,
    tax_document_path: formData.taxDocumentPath || null,
  });

  if (tmvError) {
    return { success: false, error: "Something went wrong. Please try again." };
  }

  // Step E: move all uploaded files from the tempId storage path to the real
  // application id path. Each move is best-effort — a failure here should
  // never block submission, but the stored paths always point at the real
  // application id so admin review and future lookups stay consistent.
  const moveToRealPath = (path: string) => path.replace(`/${tempId}/`, `/${applicationId}/`);

  const tryMove = async (bucket: string, fromPath: string) => {
    const toPath = moveToRealPath(fromPath);
    try {
      await admin.storage.from(bucket).move(fromPath, toPath);
    } catch (err) {
      console.error(`Failed to move ${bucket}/${fromPath} -> ${toPath}`, err);
    }
    return toPath;
  };

  if (includesIRN && formData.idDocumentPath && formData.selfiePath) {
    const newIdDocumentPath = await tryMove("id-documents", formData.idDocumentPath);
    const newSelfiePath = await tryMove("selfies", formData.selfiePath);

    await admin
      .from("irn_applications")
      .update({ id_document_path: newIdDocumentPath, selfie_path: newSelfiePath })
      .eq("application_id", applicationId);
  }

  if (includesBRN && formData.registrationDocumentPath) {
    const newRegistrationDocPath = await tryMove("business-docs", formData.registrationDocumentPath);
    const brnPathUpdate: Record<string, string> = {
      registration_document_path: newRegistrationDocPath,
    };

    if (formData.ownershipDocumentPath) {
      brnPathUpdate.ownership_document_path = await tryMove(
        "business-docs",
        formData.ownershipDocumentPath
      );
    }

    await admin.from("brn_applications").update(brnPathUpdate).eq("application_id", applicationId);
  }

  const newAddressProofPath = await tryMove("business-docs", formData.addressProofPath);
  const newBankStatementPath = await tryMove("business-docs", formData.bankStatementPath);

  const tmvPathUpdate: Record<string, string> = {
    address_proof_path: newAddressProofPath,
    bank_statement_path: newBankStatementPath,
  };

  if (formData.taxDocumentPath) {
    tmvPathUpdate.tax_document_path = await tryMove("business-docs", formData.taxDocumentPath);
  }

  await admin.from("tmv_applications").update(tmvPathUpdate).eq("application_id", applicationId);

  // Step F
  await admin.from("activity_log").insert({
    application_id: applicationId,
    user_id: verifiedUserId,
    action: "application_submitted",
    notes: `TMV application submitted. IRN status: ${irnStatus}, BRN status: ${brnStatus}`,
  });

  // Step G
  try {
    await sendApplicationSubmittedEmail(
      verifiedEmail,
      formData.ownerFullName || formData.fullName || "there",
      "tmv",
      applicationId
    );
  } catch {
    // Email delivery is best-effort and should never block submission.
  }

  // Step H (clearing localStorage) happens client-side after this resolves.

  return { success: true, applicationId };
}
