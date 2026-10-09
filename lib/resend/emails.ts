const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://certiva.space";

// Email clients load images from the public internet, so the logo must never use
// a localhost APP_URL. Links can follow APP_URL; the image cannot.
const LOGO_BASE_URL = "https://certiva.space";

const FROM = "Certiva <support@certiva.space>";
const REPLY_TO = "support@certiva.space";

const TYPE_NAMES: Record<string, string> = {
  irn: "Identity Reference Number",
  brn: "Business Reference Number",
  tmv: "Trusted Merchant Verification",
};

const TYPE_COLORS: Record<string, { text: string; bg: string }> = {
  irn: { text: "#3B5BDB", bg: "#EEF2FF" },
  brn: { text: "#10B981", bg: "#ECFDF5" },
  tmv: { text: "#D97706", bg: "#FEF3C7" },
};

function getFirstName(fullName: string): string {
  return fullName.split(" ")[0] || fullName;
}

function formatCurrentDate(): string {
  return new Date().toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export type SendEmailResult = { ok: true; id: string | null } | { ok: false; error: unknown };

// Never throws and never logs the body, so codes and reset links stay out of logs.
// Callers that must tell the user about a failure check `ok`; everyone else may ignore it.
async function sendEmail(
  to: string,
  subject: string,
  html: string,
  replyTo?: string
): Promise<SendEmailResult> {
  if (!process.env.RESEND_API_KEY) {
    console.error("[email] RESEND_API_KEY missing, skipped:", subject, to);
    return { ok: false, error: "RESEND_API_KEY missing" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM,
        to,
        reply_to: replyTo ?? REPLY_TO,
        subject,
        html,
      }),
    });

    const result = (await res.json().catch(() => null)) as {
      id?: string;
      message?: string;
      name?: string;
    } | null;

    if (!res.ok) {
      const error = result ?? { message: `HTTP ${res.status}` };
      console.error("[email] send failed:", subject, to, error);
      return { ok: false, error };
    }

    return { ok: true, id: result?.id ?? null };
  } catch (error) {
    console.error("[email] send failed:", subject, to, error);
    return { ok: false, error };
  }
}

function baseTemplate(headerBg: string, content: string, light = false): string {
  const wordmarkColor = light ? "#3B5BDB" : "#ffffff";
  const taglineColor = light ? "#94A3B8" : "rgba(255,255,255,0.7)";
  const logoFile = light ? "Certiva-logo-dark.png" : "Certiva-logo-Reversed-version.png";
  const headerBorder = light ? "border-bottom:1px solid #F1F5F9;" : "";
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#F8FAFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F8FAFF;padding:40px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;border:1px solid #E2E8F0;overflow:hidden;">
        <tr>
          <td style="background:${headerBg};padding:24px 32px;${headerBorder}">
            <table cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding-right:10px;vertical-align:middle;">
                  <img src="${LOGO_BASE_URL}/${logoFile}" alt="Certiva" width="28" height="28" style="display:block;" />
                </td>
                <td style="vertical-align:middle;">
                  <p style="margin:0;color:${wordmarkColor};font-size:18px;font-weight:700;letter-spacing:0.05em;">CERTIVA</p>
                  <p style="margin:2px 0 0;color:${taglineColor};font-size:12px;">Verify Once. Prove Anywhere.</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;">
            ${content}
          </td>
        </tr>
        <tr>
          <td style="padding:20px 32px;border-top:1px solid #F1F5F9;background:#F8FAFF;">
            <p style="margin:0;font-size:12px;color:#94A3B8;line-height:1.6;">This email was sent by Certiva. If you have questions, reply to this email or contact us at support@certiva.space</p>
            <p style="margin:8px 0 0;font-size:12px;color:#CBD5E1;">&#169; 2026 Certiva. All rights reserved.</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function ctaButton(label: string, href: string, bg = "#3B5BDB", color = "#ffffff"): string {
  return `<table cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td style="background:${bg};border-radius:10px;padding:14px 28px;">
      <a href="${href}" style="color:${color};font-size:15px;font-weight:600;text-decoration:none;">${label}</a>
    </td>
  </tr>
</table>`;
}

// ─── EMAIL 1 — WELCOME ──────────────────────────────────────────────────────

export async function sendWelcomeEmail(email: string, fullName: string) {
  const first = getFirstName(fullName);

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Welcome to Certiva</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your account has been created successfully.</p>

<p style="margin:0 0 20px;font-size:15px;color:#475569;line-height:1.7;">Certiva is your global trust infrastructure platform. Verify your identity, business, or merchant status once, and use that proof everywhere.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
  <tr>
    <td style="padding:4px;width:33%;vertical-align:top;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:8px;">
        <tr><td style="padding:12px;text-align:center;">
          <p style="margin:0 0 4px;display:inline-block;background:#EEF2FF;color:#3B5BDB;font-size:12px;font-weight:700;padding:2px 10px;border-radius:6px;">IRN</p>
          <p style="margin:6px 0 2px;font-size:14px;font-weight:700;color:#1E293B;">$49</p>
          <p style="margin:0;font-size:12px;color:#64748B;">Verify your identity</p>
        </td></tr>
      </table>
    </td>
    <td style="padding:4px;width:33%;vertical-align:top;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:8px;">
        <tr><td style="padding:12px;text-align:center;">
          <p style="margin:0 0 4px;display:inline-block;background:#ECFDF5;color:#10B981;font-size:12px;font-weight:700;padding:2px 10px;border-radius:6px;">BRN</p>
          <p style="margin:6px 0 2px;font-size:14px;font-weight:700;color:#1E293B;">$99</p>
          <p style="margin:0;font-size:12px;color:#64748B;">Verify your business</p>
        </td></tr>
      </table>
    </td>
    <td style="padding:4px;width:33%;vertical-align:top;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:8px;">
        <tr><td style="padding:12px;text-align:center;">
          <p style="margin:0 0 4px;display:inline-block;background:#FEF3C7;color:#D97706;font-size:12px;font-weight:700;padding:2px 10px;border-radius:6px;">TMV</p>
          <p style="margin:6px 0 2px;font-size:14px;font-weight:700;color:#1E293B;">$119</p>
          <p style="margin:0;font-size:12px;color:#64748B;">Verify as a merchant</p>
        </td></tr>
      </table>
    </td>
  </tr>
</table>

${ctaButton("Get Started →", `${APP_URL}/dashboard`)}`;

  return sendEmail(email, `Welcome to Certiva, ${first}`, baseTemplate("#3B5BDB", content));
}

// ─── EMAIL 2 — APPLICATION SUBMITTED ────────────────────────────────────────

export async function sendApplicationSubmittedEmail(
  email: string,
  fullName: string,
  type: string,
  applicationId: string,
  paymentStatus: string = "unpaid",
  paymentAmount?: number | null
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();
  const typeColor = TYPE_COLORS[type.toLowerCase()] ?? { text: "#3B5BDB", bg: "#EEF2FF" };

  const paymentRow =
    paymentStatus === "paid"
      ? `<span style="font-size:13px;font-weight:600;color:#10B981;">&#10003; Confirmed${
          paymentAmount != null ? ` - $${paymentAmount.toFixed(2)}` : ""
        }</span>`
      : `<span style="font-size:13px;font-weight:600;color:#94A3B8;">Pending</span>`;

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Application Submitted</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your ${typeName} application has been submitted successfully and is now in our review queue.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;margin-bottom:20px;">
  <tr>
    <td style="background:#F8FAFF;padding:12px 16px;border-bottom:1px solid #E2E8F0;">
      <p style="margin:0;font-size:11px;font-weight:700;color:#94A3B8;letter-spacing:0.06em;text-transform:uppercase;">Application Details</p>
    </td>
  </tr>
  <tr>
    <td style="padding:0 16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;width:45%;">Application ID</td>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${applicationId}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;">Credential Type</td>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;">
            <span style="background:${typeColor.bg};color:${typeColor.text};font-size:12px;font-weight:700;padding:2px 8px;border-radius:6px;">${type.toUpperCase()}</span>
            <span style="font-size:13px;color:#475569;margin-left:6px;">${typeName}</span>
          </td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;">Status</td>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#3B5BDB;">Pending Review</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;">Submitted</td>
          <td style="padding:10px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;">${formatCurrentDate()}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;font-size:13px;color:#94A3B8;">Payment</td>
          <td style="padding:10px 0;">${paymentRow}</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

<div style="background:#EEF2FF;border-radius:8px;padding:16px;margin-bottom:24px;">
  <p style="margin:0 0 6px;font-size:14px;font-weight:600;color:#3B5BDB;">What happens next?</p>
  <p style="margin:0;font-size:14px;color:#475569;line-height:1.6;">Our team will review your application within 24-48 hours. You will receive an email update on your application status. You can also check your status anytime in your dashboard.</p>
</div>

${ctaButton("View Application Status →", `${APP_URL}/apply/${type.toLowerCase()}/status/${applicationId}`)}`;

  return sendEmail(
    email,
    `Your ${typeName} application has been submitted`,
    baseTemplate("#3B5BDB", content)
  );
}

// ─── EMAIL — PAYMENT CLAIMED (to admin) ─────────────────────────────────────

// Sent to every admin/super_admin when an applicant self-reports having sent
// a PayPal payment. This is a notification only — it does not confirm
// anything. Admin must verify the transfer in their own PayPal account and
// then click "Mark as Paid" on the application before payment_status
// actually changes. Mirrors The Charta Fund's sendPaymentClaimedEmail.
export async function sendPaymentClaimedEmail(
  to: string,
  applicantName: string,
  type: string,
  applicationId: string,
  paymentReference: string,
  amount: number
) {
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Payment Reported</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">${applicantName} reports having sent a PayPal payment for their ${typeName} application. Verify it in your own PayPal account, then confirm it in the admin panel.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;margin-bottom:24px;">
  <tr>
    <td style="padding:0 16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;width:45%;">Application ID</td>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${applicationId}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;">Reference Code</td>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${paymentReference}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-size:13px;color:#94A3B8;">Amount</td>
          <td style="padding:12px 0;font-size:13px;font-weight:600;color:#1E293B;">$${amount.toFixed(2)}</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

${ctaButton("Review Application →", `${APP_URL}/admin/applications/${applicationId}`)}`;

  return sendEmail(to, `Payment reported for a ${typeName} application`, baseTemplate("#3B5BDB", content));
}

// ─── EMAIL 3 — MORE INFO REQUIRED ───────────────────────────────────────────

export async function sendMoreInfoEmail(
  email: string,
  fullName: string,
  type: string,
  applicationId: string,
  moreInfoMessage: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#D97706;letter-spacing:-0.01em;">Additional Information Required</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, we reviewed your ${typeName} application and need some additional information before we can proceed.</p>

<div style="background:#FEF3C7;border-radius:8px;padding:16px;margin-bottom:20px;">
  <p style="margin:0 0 8px;font-size:14px;font-weight:600;color:#92400E;">What we need:</p>
  <p style="margin:0;font-size:14px;color:#92400E;line-height:1.6;">${moreInfoMessage}</p>
</div>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">Please log in to your dashboard and resubmit the required documents as soon as possible.</p>

${ctaButton("Resubmit Documents →", `${APP_URL}/apply/${type.toLowerCase()}/status/${applicationId}`, "#F59E0B", "#1E293B")}`;

  return sendEmail(
    email,
    `Action Required: Additional information needed for your ${typeName} application`,
    baseTemplate("#F59E0B", content)
  );
}

// ─── EMAIL 4 — APPLICATION APPROVED ─────────────────────────────────────────

export async function sendApprovedEmail(
  email: string,
  fullName: string,
  type: string,
  credentials: Array<{ type: string; credentialNumber: string }>
) {
  const first = getFirstName(fullName);
  const firstCredential = credentials[0];

  const credentialCards = credentials
    .map((c) => {
      const col = TYPE_COLORS[c.type.toLowerCase()] ?? { text: "#3B5BDB", bg: "#EEF2FF" };
      const name = TYPE_NAMES[c.type.toLowerCase()] ?? c.type.toUpperCase();
      return `
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;margin-bottom:12px;">
  <tr>
    <td style="padding:20px;">
      <p style="margin:0 0 8px;">
        <span style="background:${col.bg};color:${col.text};font-size:12px;font-weight:700;padding:3px 10px;border-radius:6px;">${c.type.toUpperCase()}</span>
        <span style="font-size:13px;color:#475569;margin-left:8px;">${name}</span>
      </p>
      <p style="margin:8px 0 4px;font-size:20px;font-weight:700;color:#1E293B;font-family:monospace;letter-spacing:0.04em;">${c.credentialNumber}</p>
      <p style="margin:0;font-size:14px;font-weight:600;color:#059669;">&#10003; Active &amp; Verified</p>
    </td>
  </tr>
</table>`;
    })
    .join("");

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Credential Issued!</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your verification was successful. Your Certiva credential${credentials.length > 1 ? "s have" : " has"} been issued.</p>

${credentialCards}

<div style="background:#F8FAFF;border-radius:8px;padding:16px;margin:20px 0 24px;">
  <p style="margin:0;font-size:14px;color:#475569;line-height:1.6;">Your credential is now live in the public registry. Anyone can verify it at <strong>certiva.space/verify</strong> using your credential number. Your certificate is available to view and download in your dashboard.</p>
</div>

${ctaButton("View My Certificate →", `${APP_URL}/dashboard/credentials`, "#10B981")}
<p style="margin:12px 0 0;">
  <a href="https://certiva.space/verify?credential=${firstCredential?.credentialNumber ?? ""}" style="font-size:14px;color:#10B981;text-decoration:none;">Verify publicly →</a>
</p>`;

  return sendEmail(
    email,
    `Your Certiva credential${credentials.length > 1 ? "s have" : " has"} been issued 🎉`,
    baseTemplate("#10B981", content)
  );
}

// ─── EMAIL 5 — APPLICATION REJECTED ─────────────────────────────────────────

export async function sendRejectedEmail(
  email: string,
  fullName: string,
  type: string,
  applicationId: string,
  rejectionReason: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Application Update</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, after reviewing your ${typeName} application, we were unable to approve it at this time.</p>

<div style="background:#FEF2F2;border-radius:8px;padding:16px;margin-bottom:20px;">
  <p style="margin:0 0 8px;font-size:14px;font-weight:600;color:#991B1B;">Reason:</p>
  <p style="margin:0;font-size:14px;color:#DC2626;line-height:1.6;">${rejectionReason}</p>
</div>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">If you believe this decision was made in error, or if you would like to apply again with corrected documents, please contact our support team.</p>

<table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:12px;">
  <tr>
    <td style="background:#475569;border-radius:10px;padding:14px 28px;">
      <a href="https://certiva.space/contact" style="color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">Contact Support →</a>
    </td>
  </tr>
</table>
<p style="margin:0;">
  <a href="${APP_URL}/dashboard" style="font-size:14px;color:#64748B;text-decoration:underline;">Back to Dashboard →</a>
</p>`;

  return sendEmail(
    email,
    `Update on your ${typeName} application`,
    baseTemplate("#64748B", content)
  );
}

// ─── EMAIL 6 — CREDENTIAL SUSPENDED ─────────────────────────────────────────

export async function sendSuspendedEmail(
  email: string,
  fullName: string,
  type: string,
  credentialNumber: string,
  suspendedReason: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Credential Suspended</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your ${typeName} credential has been suspended.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;margin-bottom:20px;">
  <tr>
    <td style="padding:0 16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;width:40%;">Credential</td>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${credentialNumber}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-size:13px;color:#94A3B8;">Status</td>
          <td style="padding:12px 0;font-size:13px;font-weight:600;color:#D97706;">&#8856; Suspended</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

<div style="background:#FEF3C7;border-radius:8px;padding:16px;margin-bottom:20px;">
  <p style="margin:0;font-size:14px;color:#92400E;line-height:1.6;"><strong>Reason:</strong> ${suspendedReason}</p>
</div>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">While suspended, your credential will show as inactive in Certiva's public registry. If you believe this was done in error, please contact support.</p>

${ctaButton("Contact Support →", "https://certiva.space/contact", "#F59E0B", "#1E293B")}`;

  return sendEmail(
    email,
    `Your Certiva ${typeName} credential has been suspended`,
    baseTemplate("#F59E0B", content)
  );
}

// ─── EMAIL 7 — CREDENTIAL REINSTATED ────────────────────────────────────────

export async function sendReinstatedEmail(
  email: string,
  fullName: string,
  type: string,
  credentialNumber: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Credential Reinstated</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your ${typeName} credential has been reinstated and is now active again.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ECFDF5;border:1px solid #A7F3D0;border-radius:12px;margin-bottom:20px;">
  <tr>
    <td style="padding:20px;">
      <p style="margin:0 0 8px;font-size:13px;color:#475569;">Credential Number</p>
      <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#1E293B;font-family:monospace;letter-spacing:0.04em;">${credentialNumber}</p>
      <p style="margin:0;font-size:14px;font-weight:600;color:#059669;">&#10003; Active &amp; Verified</p>
    </td>
  </tr>
</table>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">Your credential is live again in the public registry.</p>

${ctaButton("View My Credential →", `${APP_URL}/dashboard/credentials`, "#10B981")}`;

  return sendEmail(
    email,
    `Your Certiva ${typeName} credential has been reinstated`,
    baseTemplate("#10B981", content)
  );
}

// ─── EMAIL 8 — CREDENTIAL REVOKED ───────────────────────────────────────────

export async function sendRevokedEmail(
  email: string,
  fullName: string,
  type: string,
  credentialNumber: string,
  revokedReason: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Credential Revoked</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your ${typeName} credential has been permanently revoked by Certiva.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;margin-bottom:20px;">
  <tr>
    <td style="padding:0 16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;width:40%;">Credential</td>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${credentialNumber}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-size:13px;color:#94A3B8;">Status</td>
          <td style="padding:12px 0;font-size:13px;font-weight:600;color:#EF4444;">Permanently Revoked</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

<div style="background:#FEF2F2;border-radius:8px;padding:16px;margin-bottom:20px;">
  <p style="margin:0;font-size:14px;color:#991B1B;line-height:1.6;"><strong>Reason:</strong> ${revokedReason}</p>
</div>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">This action is permanent. The credential has been removed from the public registry. If you believe this was done in error, please contact our support team.</p>

${ctaButton("Contact Support →", "https://certiva.space/contact", "#EF4444")}`;

  return sendEmail(
    email,
    `Your Certiva ${typeName} credential has been permanently revoked`,
    baseTemplate("#EF4444", content)
  );
}

// ─── AUTH EMAIL — VERIFICATION CODE ─────────────────────────────────────────

export async function sendVerificationCodeEmail(to: string, code: string) {
  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Verify your email</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Enter this code on Certiva to finish creating your account.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#EEF2FF;border-radius:12px;margin-bottom:20px;">
  <tr>
    <td align="center" style="padding:24px 16px;">
      <p style="margin:0;font-size:36px;font-weight:700;color:#3B5BDB;font-family:'SF Mono',Menlo,Consolas,monospace;letter-spacing:0.4em;padding-left:0.4em;">${code}</p>
    </td>
  </tr>
</table>

<p style="margin:0 0 8px;font-size:14px;color:#475569;line-height:1.6;">This code expires in 10 minutes.</p>
<p style="margin:0;font-size:13px;color:#94A3B8;line-height:1.6;">If you did not sign up for Certiva, ignore this email.</p>`;

  return sendEmail(to, "Your Certiva verification code", baseTemplate("#ffffff", content, true));
}

// ─── AUTH EMAIL — PASSWORD RESET ────────────────────────────────────────────

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Reset your password</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">We received a request to reset the password for your Certiva account. Use the button below to choose a new one.</p>

${ctaButton("Reset Password", resetUrl)}

<p style="margin:20px 0 8px;font-size:14px;color:#475569;line-height:1.6;">This link expires in 1 hour.</p>
<p style="margin:0;font-size:13px;color:#94A3B8;line-height:1.6;">If you did not request a password reset, ignore this email. Your password will not change.</p>`;

  return sendEmail(to, "Reset your Certiva password", baseTemplate("#ffffff", content, true));
}

// ─── EMAIL 10 — CONTACT FORM AUTO-REPLY ─────────────────────────────────────

export async function sendContactConfirmationEmail(
  email: string,
  fullName: string,
  subject: string,
  reason: string
) {
  const first = getFirstName(fullName);

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Message Received</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, thank you for reaching out. We have received your message and will get back to you within 24-48 hours.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F8FAFF;border-radius:8px;margin-bottom:24px;">
  <tr>
    <td style="padding:16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:6px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#94A3B8;width:45%;">Subject</td>
          <td style="padding:6px 0;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#1E293B;">${subject || reason}</td>
        </tr>
        <tr>
          <td style="padding:6px 0;border-bottom:1px solid #E2E8F0;font-size:13px;color:#94A3B8;">Sent to</td>
          <td style="padding:6px 0;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:600;color:#1E293B;">support@certiva.space</td>
        </tr>
        <tr>
          <td style="padding:6px 0;font-size:13px;color:#94A3B8;">Response time</td>
          <td style="padding:6px 0;font-size:13px;font-weight:600;color:#1E293B;">24-48 hours</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

<p style="margin:0 0 12px;font-size:15px;color:#475569;line-height:1.7;">In the meantime, you may find your answer in our FAQ or blog:</p>

<p style="margin:0 0 8px;">
  <a href="https://certiva.space/pricing" style="font-size:14px;color:#3B5BDB;text-decoration:none;font-weight:600;">View FAQ →</a>
</p>
<p style="margin:0;">
  <a href="https://certiva.space/blog" style="font-size:14px;color:#3B5BDB;text-decoration:none;font-weight:600;">Read our Blog →</a>
</p>`;

  return sendEmail(
    email,
    "We received your message - Certiva Support",
    baseTemplate("#3B5BDB", content)
  );
}

// ─── RESUBMISSION (supplementary) ───────────────────────────────────────────

export async function sendResubmissionEmail(
  email: string,
  fullName: string,
  applicationId: string,
  type: string
) {
  const first = getFirstName(fullName);
  const typeName = TYPE_NAMES[type.toLowerCase()] ?? type.toUpperCase();

  const content = `
<h1 style="margin:0 0 8px;font-size:24px;font-weight:700;color:#1E293B;letter-spacing:-0.01em;">Documents Received</h1>
<p style="margin:0 0 24px;font-size:15px;color:#64748B;line-height:1.7;">Hi ${first}, your updated ${typeName} documents have been received and your application has re-entered the review queue.</p>

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;margin-bottom:20px;">
  <tr>
    <td style="padding:0 16px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;color:#94A3B8;width:40%;">Application ID</td>
          <td style="padding:12px 0;border-bottom:1px solid #F8FAFF;font-size:13px;font-weight:600;color:#1E293B;font-family:monospace;">${applicationId}</td>
        </tr>
        <tr>
          <td style="padding:12px 0;font-size:13px;color:#94A3B8;">Status</td>
          <td style="padding:12px 0;font-size:13px;font-weight:600;color:#3B5BDB;">Pending Review</td>
        </tr>
      </table>
    </td>
  </tr>
</table>

<p style="margin:0 0 24px;font-size:15px;color:#475569;line-height:1.7;">We will review your updated submission within 24-48 hours and notify you by email.</p>

${ctaButton("View Application Status →", `${APP_URL}/apply/${type.toLowerCase()}/status/${applicationId}`)}`;

  return sendEmail(
    email,
    `Your ${typeName} application has been resubmitted`,
    baseTemplate("#3B5BDB", content)
  );
}
