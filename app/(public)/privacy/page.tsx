import Link from "next/link";

import { PrivacyToc } from "@/components/privacy/PrivacyToc";
import {
  PolicySection,
  PolicyP,
  PolicyH3,
  PolicyList,
  PolicyHighlight,
} from "@/components/privacy/PolicyElements";

export default function PrivacyPage() {
  return (
    <>
      {/* HERO */}
      <section className="bg-section-alt px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-[860px]">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Legal
          </span>
          <h1 className="mt-4 text-[30px] font-bold tracking-tightest text-heading sm:text-[32px] lg:text-[48px]">
            Privacy Policy
          </h1>
          <p className="mt-4 max-w-[560px] text-[15px] leading-[1.7] text-body sm:text-[17px]">
            Certiva is built on a foundation of privacy. This policy explains what information we
            collect, how we use it, and the rights you have over your data.
          </p>
          <p className="mt-6 text-sm text-[#94A3B8]">Last updated: June 2026</p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="bg-warm-white px-6 py-12 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-[1100px] lg:flex lg:gap-20">
          <PrivacyToc />

          <div className="min-w-0 flex-1">
            <PolicySection id="collect" title="Information We Collect">
              <PolicyP>
                Certiva collects information that is necessary to verify your identity, business,
                or merchant status and to provide you with a verified credential. We collect only
                what we need — nothing more.
              </PolicyP>

              <PolicyH3>Account Information</PolicyH3>
              <PolicyP>When you create a Certiva account, we collect:</PolicyP>
              <PolicyList
                items={[
                  "Full name",
                  "Email address",
                  "Password (stored as a one-way hash — never in plain text)",
                  "Phone number",
                  "Country of residence",
                  "Date of birth",
                ]}
              />

              <PolicyH3>Application Information</PolicyH3>
              <PolicyP>When you apply for a credential, we collect:</PolicyP>
              <PolicyList
                items={[
                  "The personal or business information required for the specific credential type (IRN, BRN, or TMV)",
                  "Uploaded identity documents (passport, driver's license, national ID, or equivalent)",
                  "A selfie image captured at the time of application",
                  "Business registration documents (for BRN and TMV)",
                  "Bank ownership documentation (for TMV only)",
                  "Business address documentation (for TMV only)",
                ]}
              />

              <PolicyH3>Automatically Collected Information</PolicyH3>
              <PolicyP>When you use Certiva, we automatically collect:</PolicyP>
              <PolicyList
                items={[
                  "IP address",
                  "Browser type and version",
                  "Device type",
                  "Pages visited and time spent on each page",
                  "Referring website",
                ]}
              />

              <PolicyHighlight>
                Certiva does not collect payment card information directly. All payments are
                processed by a third-party payment processor. We receive only a payment
                confirmation — never your card details.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="use" title="How We Use Your Information">
              <PolicyP>We use the information we collect for the following purposes only:</PolicyP>
              <PolicyList
                items={[
                  "To verify your identity, business, or merchant status as part of your credential application",
                  "To issue your IRN, BRN, or TMV credential upon successful verification",
                  "To communicate with you about your application status, credential issuance, and account activity",
                  "To maintain the public verification registry that allows others to verify your credential number",
                  "To detect and prevent fraud, abuse, and unauthorized use of the Certiva platform",
                  "To improve the Certiva platform and user experience",
                  "To comply with applicable laws and regulations",
                ]}
              />
              <PolicyHighlight>
                Certiva does not use your information for advertising. We do not sell your data to
                third parties. We do not share your information with data brokers. Your data is
                used only for the purposes listed above.
              </PolicyHighlight>
              <PolicyP>
                Certiva is a private platform and its verification credentials are platform-issued
                trust indicators, independent of any government or regulatory identity
                verification system.
              </PolicyP>
            </PolicySection>

            <PolicySection id="storage" title="How We Store Your Information">
              <PolicyP>
                Certiva stores your information on secure, encrypted servers provided by Supabase,
                a trusted cloud infrastructure provider. All data is encrypted at rest and in
                transit using industry-standard encryption protocols.
              </PolicyP>

              <PolicyH3>Document Storage</PolicyH3>
              <PolicyP>
                Identity documents, selfie images, and business documents uploaded during the
                verification process are stored in private, access-controlled storage buckets.
                These documents are:
              </PolicyP>
              <PolicyList
                items={[
                  "Encrypted at rest using AES-256 encryption",
                  "Accessible only to authorized Certiva verification staff during the review process",
                  "Never publicly accessible under any circumstances",
                  "Never shared with third parties except as required by law",
                ]}
              />

              <PolicyH3>Credential Data</PolicyH3>
              <PolicyP>
                Your issued credential data — including your credential number, credential type,
                and verification status — is stored in Certiva&apos;s database with row-level
                security enforced. Only the minimum information required for public verification
                is accessible via the public registry.
              </PolicyP>

              <PolicyHighlight>
                The public verification registry reveals only: credential number, credential
                type, holder&apos;s full name, verification status, and issue date. No documents,
                contact details, or private information are ever publicly disclosed.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="retention" title="Document Retention">
              <PolicyP>
                Certiva retains your information for as long as your account remains active and
                your credential is valid. Specifically:
              </PolicyP>
              <PolicyList
                items={[
                  "Account information is retained for the lifetime of your account",
                  "Application documents are retained for the duration your credential is active and for a period of up to 3 years after credential expiry or account closure for compliance purposes",
                  "Activity logs are retained for up to 2 years",
                  "Automatically collected browsing data is retained for up to 12 months",
                ]}
              />
              <PolicyP>
                If you request deletion of your account and data, we will process your request
                within 30 days subject to any legal retention obligations that may apply.
              </PolicyP>
            </PolicySection>

            <PolicySection id="sharing" title="Information We Share">
              <PolicyP>
                Certiva does not sell, rent, or trade your personal information. We share
                information only in the following limited circumstances:
              </PolicyP>

              <PolicyH3>Verification Processing</PolicyH3>
              <PolicyP>
                During the verification process, your submitted documents and information are
                accessed by Certiva&apos;s verification staff for the sole purpose of reviewing
                your application. No third-party verification companies receive your documents in
                Version 1 of the Certiva platform.
              </PolicyP>

              <PolicyH3>Legal Requirements</PolicyH3>
              <PolicyP>
                Certiva may disclose your information if required to do so by law, court order, or
                government authority. We will notify you of such requests where legally permitted
                to do so.
              </PolicyP>

              <PolicyH3>Service Providers</PolicyH3>
              <PolicyP>
                Certiva uses a limited number of trusted service providers to operate the
                platform:
              </PolicyP>
              <PolicyList
                items={[
                  "Supabase — database and file storage infrastructure",
                  "Resend — transactional email delivery",
                  "Vercel — website hosting and deployment",
                  "Payment processor — payment processing (card data never reaches Certiva servers)",
                ]}
              />
              <PolicyP>
                Each service provider is bound by data processing agreements and may only use your
                information to provide their specific service to Certiva.
              </PolicyP>

              <PolicyHighlight>
                Certiva will never share your identity documents or selfie images with any third
                party except as required by law.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="rights" title="Your Privacy Rights">
              <PolicyP>
                Depending on your country of residence, you may have the following rights
                regarding your personal information:
              </PolicyP>

              <PolicyH3>Right to Access</PolicyH3>
              <PolicyP>
                You have the right to request a copy of the personal information Certiva holds
                about you. You can access most of your information directly through your Certiva
                dashboard.
              </PolicyP>

              <PolicyH3>Right to Correction</PolicyH3>
              <PolicyP>
                You have the right to request that we correct inaccurate or incomplete
                information we hold about you.
              </PolicyP>

              <PolicyH3>Right to Deletion</PolicyH3>
              <PolicyP>
                You have the right to request deletion of your personal information. Please note
                that deleting your account will result in the revocation of any active
                credentials, as credentials cannot exist without an associated verified account.
              </PolicyP>

              <PolicyH3>Right to Data Portability</PolicyH3>
              <PolicyP>
                You have the right to request your personal data in a structured,
                machine-readable format.
              </PolicyP>

              <PolicyH3>Right to Object</PolicyH3>
              <PolicyP>
                You have the right to object to processing of your personal information in
                certain circumstances.
              </PolicyP>

              <PolicyP>
                To exercise any of these rights, please submit a request through our Contact page
                selecting Privacy &amp; Data as your reason.
              </PolicyP>

              <Link
                href="/contact"
                className="mt-4 inline-block rounded-button bg-primary px-6 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-primary-dark"
              >
                Submit a Privacy Request →
              </Link>
            </PolicySection>

            <PolicySection id="cookies" title="Cookies">
              <PolicyP>
                Certiva uses a minimal number of cookies that are strictly necessary for the
                platform to function:
              </PolicyP>
              <PolicyList
                items={[
                  "Authentication session cookie — keeps you logged in to your Certiva account",
                  "Security cookie — protects against cross-site request forgery attacks",
                  "Preference cookie — remembers your language and display preferences",
                ]}
              />
              <PolicyP>
                Certiva does not use advertising cookies, tracking cookies, or third-party
                analytics cookies that follow you across the web. You cannot opt out of strictly
                necessary cookies as they are required for the platform to function.
              </PolicyP>
            </PolicySection>

            <PolicySection id="children" title="Children's Privacy">
              <PolicyP>
                Certiva is not intended for use by individuals under the age of 18. We do not
                knowingly collect personal information from anyone under 18 years of age.
              </PolicyP>
              <PolicyP>
                If you are a parent or guardian and believe your child has provided us with
                personal information, please contact us immediately at support@certiva.space and we
                will take steps to remove that information from our systems.
              </PolicyP>
            </PolicySection>

            <PolicySection id="changes" title="Changes to This Policy">
              <PolicyP>
                Certiva may update this Privacy Policy from time to time to reflect changes in our
                practices, technology, legal requirements, or other factors.
              </PolicyP>
              <PolicyP>When we make significant changes, we will:</PolicyP>
              <PolicyList
                items={[
                  "Update the 'Last updated' date at the top of this page",
                  "Send an email notification to all registered Certiva users",
                  "Display a notice on the Certiva dashboard for 30 days following the change",
                ]}
              />
              <PolicyP>
                Your continued use of Certiva after any changes to this policy constitutes your
                acceptance of the updated terms. If you do not agree with the updated policy, you
                should discontinue use of the platform and may request deletion of your account.
              </PolicyP>
            </PolicySection>

            <PolicySection id="contact-privacy" title="Contact Us">
              <PolicyP>
                If you have questions, concerns, or requests related to this Privacy Policy or
                your personal data, please contact us:
              </PolicyP>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    Privacy &amp; Data Requests
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-primary">support@certiva.space</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    Data access, deletion, and privacy complaints
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    General Support
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-primary">support@certiva.space</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    Application and credential questions
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    Response Time
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-heading">Within 30 days</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    For privacy requests as required by applicable law
                  </p>
                </div>
              </div>
            </PolicySection>
          </div>
        </div>
      </section>
    </>
  );
}
