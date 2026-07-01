"use server";

import { sendContactConfirmationEmail } from "@/lib/resend/emails";

export type ContactFormInput = {
  reason: string;
  fullName: string;
  email: string;
  subject: string;
  values: Record<string, string>;
};

function buildNotificationBody(input: ContactFormInput): string {
  const { reason, fullName, email, values } = input;

  let extraRows = "";

  if (reason === "application") {
    if (values.credentialType) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Credential Type:</strong> ${values.credentialType}</p>`;
    }
    if (values.applicationId) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Application ID:</strong> ${values.applicationId}</p>`;
    }
  } else if (reason === "partnership") {
    if (values.companyName) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Company:</strong> ${values.companyName}</p>`;
    }
    if (values.companyWebsite) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Website:</strong> ${values.companyWebsite}</p>`;
    }
    if (values.platformType) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Platform Type:</strong> ${values.platformType}</p>`;
    }
    if (values.mau) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Monthly Active Users:</strong> ${values.mau}</p>`;
    }
  } else if (reason === "privacy") {
    if (values.requestType) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Request Type:</strong> ${values.requestType}</p>`;
    }
  } else if (reason === "general") {
    if (values.subject) {
      extraRows += `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Subject:</strong> ${values.subject}</p>`;
    }
  }

  return `<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>From:</strong> ${fullName}</p>
<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Email:</strong> ${email}</p>
<p style="margin:0 0 8px;font-size:14px;color:#1E293B;"><strong>Type:</strong> ${reason}</p>
${extraRows}
<p style="margin:16px 0 6px;font-size:14px;color:#1E293B;"><strong>Message:</strong></p>
<p style="margin:0 0 16px;font-size:14px;color:#1E293B;line-height:1.6;white-space:pre-wrap;">${values.message ?? ""}</p>
<p style="margin:16px 0 0;font-size:12px;color:#94A3B8;">Sent from certiva.space/contact</p>`;
}

export async function submitContactForm(
  input: ContactFormInput
): Promise<{ success: boolean; error?: string }> {
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: "Email service not configured." };
  }

  const { reason, fullName, email, subject } = input;

  if (!email || !fullName) {
    return { success: false, error: "Missing required fields." };
  }

  const notificationSubject = `New ${reason} message from ${fullName}`;
  const notificationHtml = buildNotificationBody(input);

  try {
    await Promise.all([
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Certiva <support@certiva.space>",
          to: "support@certiva.space",
          reply_to: email,
          subject: notificationSubject,
          html: notificationHtml,
        }),
      }),
      sendContactConfirmationEmail(email, fullName, subject || reason, reason),
    ]);

    return { success: true };
  } catch {
    return { success: false, error: "Failed to send message. Please try again." };
  }
}
