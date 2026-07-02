import { LegalToc } from "@/components/shared/LegalToc";
import { TOC_SECTIONS } from "@/components/terms/terms-data";
import { AgreementBanner } from "@/components/terms/AgreementBanner";
import {
  PolicySection,
  PolicyP,
  PolicyH3,
  PolicyList,
  PolicyHighlight,
} from "@/components/privacy/PolicyElements";

export default function TermsPage() {
  return (
    <>
      {/* HERO */}
      <section className="bg-section-alt px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-[860px]">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Legal
          </span>
          <h1 className="mt-4 text-[30px] font-bold tracking-tightest text-heading sm:text-[32px] lg:text-[48px]">
            Terms of Service
          </h1>
          <p className="mt-4 max-w-[560px] text-[15px] leading-[1.7] text-body sm:text-[17px]">
            By using Certiva, you agree to these terms. Please read them carefully. They explain
            your rights, your responsibilities, and how Certiva operates.
          </p>
          <p className="mt-6 text-sm text-[#94A3B8]">Last updated: June 2026</p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="bg-warm-white px-6 py-12 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-[1100px] lg:flex lg:gap-20">
          <LegalToc sections={TOC_SECTIONS} />

          <div className="min-w-0 flex-1">
            <PolicySection id="acceptance" title="Acceptance of Terms">
              <PolicyP>
                By creating an account, submitting a verification application, or using any part
                of the Certiva platform, you agree to be bound by these Terms of Service and our
                Privacy Policy.
              </PolicyP>
              <PolicyP>If you do not agree to these terms, you must not use the Certiva platform.</PolicyP>
              <PolicyP>
                These terms apply to all visitors, registered users, and anyone else who accesses
                or uses the Certiva platform.
              </PolicyP>
              <PolicyHighlight>
                These Terms of Service constitute a legally binding agreement between you and
                Certiva. If you are using Certiva on behalf of a business, you represent that you
                have the authority to bind that business to these terms.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="eligibility" title="Who Can Use Certiva">
              <PolicyP>To use the Certiva platform, you must meet all of the following requirements:</PolicyP>
              <PolicyList
                items={[
                  "You must be at least 18 years of age",
                  "You must be a human individual — automated accounts and bots are not permitted",
                  "You must provide accurate, truthful, and complete information during registration and verification",
                  "You must not be prohibited from using Certiva under the laws of your country of residence or any other applicable jurisdiction",
                  "You must not have had a Certiva account previously terminated for violation of these terms",
                ]}
              />
              <PolicyP>
                By using Certiva, you represent and warrant that you meet all of these
                eligibility requirements.
              </PolicyP>

              <PolicyH3>One Account Per Person</PolicyH3>
              <PolicyP>
                Each individual may hold only one Certiva account. Creating multiple accounts to
                circumvent a suspension, rejection, or to obtain multiple credentials of the same
                type is strictly prohibited and will result in permanent termination of all
                associated accounts.
              </PolicyP>
            </PolicySection>

            <PolicySection id="account" title="Your Account">
              <PolicyH3>Account Registration</PolicyH3>
              <PolicyP>
                When you create a Certiva account, you must provide accurate and complete
                information. You are responsible for keeping your account information current and
                accurate at all times.
              </PolicyP>

              <PolicyH3>Account Security</PolicyH3>
              <PolicyP>
                You are responsible for maintaining the confidentiality of your account password
                and for all activity that occurs under your account. You must:
              </PolicyP>
              <PolicyList
                items={[
                  "Choose a strong, unique password for your Certiva account",
                  "Never share your account credentials with any other person",
                  "Notify Certiva immediately at support@certiva.space if you suspect unauthorized access to your account",
                  "Log out of your account when using shared or public devices",
                ]}
              />
              <PolicyP>
                Certiva will not be liable for any loss or damage arising from unauthorized use of
                your account where you have failed to keep your credentials secure.
              </PolicyP>

              <PolicyH3>Account Accuracy</PolicyH3>
              <PolicyP>
                You agree not to misrepresent your identity, submit false documents, or provide
                inaccurate information at any point during registration or the verification
                process. Providing false information is grounds for immediate account termination
                and may constitute fraud under applicable law.
              </PolicyP>
            </PolicySection>

            <PolicySection id="services" title="Verification Services">
              <PolicyH3>What Certiva Does</PolicyH3>
              <PolicyP>
                Certiva provides a verification service that reviews submitted identity and
                business documents and issues trust credentials to applicants whose information
                has been successfully verified. Certiva issues three credential types:
              </PolicyP>
              <PolicyList
                items={[
                  "IRN — Identity Reference Number: verifies individual identity",
                  "BRN — Business Reference Number: verifies business legitimacy",
                  "TMV — Trusted Merchant Verification: verifies merchant credibility",
                ]}
              />

              <PolicyH3>What Certiva Does Not Do</PolicyH3>
              <PolicyP>
                Certiva is not a government authority. Certiva credentials are not
                government-issued documents and do not replace official identification for legal,
                governmental, or regulatory purposes where official identification is
                specifically required.
              </PolicyP>
              <PolicyP>
                Certiva issues platform-generated trust credentials for informational and
                trust-signaling purposes only. Certiva credentials are not government-issued
                identity documents and do not constitute legally recognized verification under any
                applicable regulatory framework. Certiva operates as an independent, private trust
                infrastructure platform. Users and third parties relying on Certiva credentials do
                so at their own discretion. Certiva makes no representation that its credentials
                satisfy any legal, regulatory, or institutional identity verification requirement.
              </PolicyP>

              <PolicyH3>Verification Decisions</PolicyH3>
              <PolicyP>
                Certiva reserves the right to approve, reject, request additional information, or
                suspend any verification application at its sole discretion. Certiva&apos;s
                verification decisions are final.
              </PolicyP>
              <PolicyP>
                Certiva does not guarantee that every application will result in credential
                issuance. Submitting an application and paying the verification fee does not
                guarantee approval.
              </PolicyP>

              <PolicyH3>Verification Timeframes</PolicyH3>
              <PolicyP>
                Certiva will make reasonable efforts to review applications within 24 to 48 hours
                of submission. However, Certiva does not guarantee any specific timeframe for
                verification review. Complex applications or high application volumes may result
                in longer review periods.
              </PolicyP>

              <PolicyHighlight>
                If your application requires more information, you will receive an email
                explaining what is needed. You are responsible for resubmitting the required
                information within a reasonable timeframe. Certiva reserves the right to close
                applications that remain incomplete for an extended period.
              </PolicyHighlight>

              <PolicyH3>Accuracy of Submitted Information</PolicyH3>
              <PolicyP>
                You are solely responsible for the accuracy of all information and documents
                submitted to Certiva. Submitting altered, falsified, or fraudulent documents is a
                serious violation of these terms and may result in criminal liability under
                applicable law.
              </PolicyP>
            </PolicySection>

            <PolicySection id="payments" title="Payments and Refunds">
              <PolicyH3>Pricing</PolicyH3>
              <PolicyP>Certiva charges a one-time fee for each verification application:</PolicyP>
              <PolicyList
                items={[
                  "IRN — Identity Reference Number: $49",
                  "BRN — Business Reference Number: $99",
                  "TMV — Trusted Merchant Verification: $119",
                ]}
              />
              <PolicyP>
                Prices are displayed in United States Dollars (USD). Certiva reserves the right to
                change pricing at any time. Price changes will not affect applications already
                submitted and paid.
              </PolicyP>

              <PolicyH3>Payment Processing</PolicyH3>
              <PolicyP>
                All payments are processed by a third-party payment processor. By making a
                payment, you also agree to the payment processor&apos;s terms of service. Certiva
                does not store your payment card information.
              </PolicyP>

              <PolicyH3>No Refund Policy</PolicyH3>
              <PolicyP>
                All verification fees are non-refundable once an application has been submitted.
              </PolicyP>

              <PolicyHighlight variant="danger">
                Certiva operates a strict no-refund policy. The verification fee covers the cost
                of reviewing your application regardless of the outcome. If your application is
                rejected, the fee is not refunded. If your application requires more information
                and you choose not to resubmit, the fee is not refunded. By submitting an
                application, you acknowledge and accept this policy.
              </PolicyHighlight>

              <PolicyH3>Bundled Applications</PolicyH3>
              <PolicyP>
                When a BRN or TMV application includes identity verification because the
                applicant does not hold an active IRN, the identity verification is included at no
                additional charge within the BRN or TMV fee. No separate IRN fee is charged in
                this case.
              </PolicyP>
            </PolicySection>

            <PolicySection id="credentials" title="Credentials and Certificates">
              <PolicyH3>Credential Issuance</PolicyH3>
              <PolicyP>
                Upon successful verification, Certiva will issue a unique credential number in
                the format XXX-XXXX-XXXX-XXXX and generate a digital certificate associated with
                that credential.
              </PolicyP>

              <PolicyH3>Credential Validity</PolicyH3>
              <PolicyP>Credentials are valid indefinitely unless:</PolicyP>
              <PolicyList
                items={[
                  "The credential is suspended by Certiva for violation of these terms",
                  "The credential is revoked by Certiva following detection of fraud or misrepresentation",
                  "The underlying documents expire and the holder does not provide updated documentation when requested",
                  "The account associated with the credential is terminated",
                ]}
              />

              <PolicyH3>One Credential Per Entity</PolicyH3>
              <PolicyP>
                Each individual may hold only one active IRN. Each business entity may hold only
                one active BRN. Each merchant entity may hold only one active TMV. Attempting to
                obtain duplicate credentials is prohibited.
              </PolicyP>

              <PolicyH3>Public Registry</PolicyH3>
              <PolicyP>
                Your credential number, credential type, full name, verification status, and
                issue date will be listed in Certiva&apos;s public verification registry. This
                listing is a core feature of the Certiva service and cannot be opted out of while
                your credential remains active.
              </PolicyP>
              <PolicyP>
                If you wish to remove your information from the public registry, you must request
                deletion of your account and credential.
              </PolicyP>

              <PolicyH3>Credential Suspension and Revocation</PolicyH3>
              <PolicyP>Certiva reserves the right to suspend or revoke any credential at any time if:</PolicyP>
              <PolicyList
                items={[
                  "Fraudulent or falsified documents are discovered after issuance",
                  "The credential holder violates these terms of service",
                  "A legal authority requires suspension or revocation",
                  "The credential holder requests suspension or deletion",
                ]}
              />
              <PolicyP>
                Certiva will make reasonable efforts to notify credential holders of suspension
                or revocation via email.
              </PolicyP>
            </PolicySection>

            <PolicySection id="conduct" title="Prohibited Conduct">
              <PolicyP>You agree not to use the Certiva platform to do any of the following:</PolicyP>
              <PolicyList
                items={[
                  "Submit false, altered, or fraudulent identity or business documents",
                  "Impersonate any person or entity or misrepresent your affiliation with any person or entity",
                  "Attempt to obtain a credential on behalf of another person without their explicit consent and authorization",
                  "Create multiple accounts or attempt to circumvent an account suspension or ban",
                  "Use Certiva credentials for any illegal purpose or in violation of any applicable law",
                  "Attempt to reverse engineer, hack, or compromise the security of the Certiva platform",
                  "Use automated tools, bots, or scripts to access or interact with the Certiva platform",
                  "Interfere with or disrupt the Certiva platform or servers",
                  "Attempt to access any part of the platform you are not authorized to access",
                  "Use the public verification registry to harvest personal information or conduct mass lookups for commercial purposes",
                  "Share or resell your Certiva account or credentials to any other person",
                ]}
              />
              <PolicyHighlight>
                Violation of any prohibited conduct may result in immediate account termination,
                credential revocation, and where applicable, referral to law enforcement
                authorities. Certiva takes fraudulent use of its platform extremely seriously.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="ip" title="Intellectual Property">
              <PolicyH3>Certiva&apos;s Intellectual Property</PolicyH3>
              <PolicyP>
                The Certiva platform, including its design, code, content, branding, logos,
                credential formats, and certificate designs, are the intellectual property of
                Certiva and are protected by applicable copyright, trademark, and other
                intellectual property laws.
              </PolicyP>
              <PolicyP>
                You may not reproduce, distribute, modify, or create derivative works of any
                Certiva content without explicit written permission.
              </PolicyP>

              <PolicyH3>Your Content</PolicyH3>
              <PolicyP>
                You retain ownership of the documents and information you submit to Certiva. By
                submitting documents and information, you grant Certiva a limited, non-exclusive
                license to use that information solely for the purpose of providing the
                verification service.
              </PolicyP>

              <PolicyH3>Credential Usage</PolicyH3>
              <PolicyP>
                Your issued Certiva credential and certificate are for your personal use. You may
                share your credential number and certificate for the purpose of proving your
                verification status. You may not alter, modify, or misrepresent any Certiva
                certificate.
              </PolicyP>
            </PolicySection>

            <PolicySection id="liability" title="Limitation of Liability">
              <PolicyH3>No Warranty</PolicyH3>
              <PolicyP>
                The Certiva platform is provided on an &quot;as is&quot; and &quot;as
                available&quot; basis. Certiva makes no warranties, express or implied, regarding
                the platform, including but not limited to warranties of merchantability, fitness
                for a particular purpose, or non-infringement.
              </PolicyP>

              <PolicyH3>Platform Availability</PolicyH3>
              <PolicyP>
                Certiva does not guarantee that the platform will be available at all times. The
                platform may be temporarily unavailable due to maintenance, technical issues, or
                circumstances beyond Certiva&apos;s control.
              </PolicyP>

              <PolicyH3>Third Party Acceptance</PolicyH3>
              <PolicyP>
                Certiva credentials are issued by Certiva as a trust signal. Certiva does not
                guarantee that any third party, platform, marketplace, or organization will
                accept or recognize Certiva credentials. The decision to accept a Certiva
                credential rests entirely with the receiving party.
              </PolicyP>

              <PolicyHighlight>
                To the maximum extent permitted by applicable law, Certiva shall not be liable for
                any indirect, incidental, special, consequential, or punitive damages arising from
                your use of, or inability to use, the Certiva platform — including but not limited
                to loss of data, loss of revenue, or reputational harm. Certiva&apos;s total
                liability to you for any claim arising from these terms shall not exceed the
                amount you paid to Certiva in the 12 months preceding the claim.
              </PolicyHighlight>
            </PolicySection>

            <PolicySection id="termination" title="Termination">
              <PolicyH3>Termination by You</PolicyH3>
              <PolicyP>
                You may close your Certiva account at any time by submitting a deletion request
                through the Contact page. Closing your account will result in the revocation of
                all active credentials associated with your account. Paid verification fees are
                non-refundable upon account closure.
              </PolicyP>

              <PolicyH3>Termination by Certiva</PolicyH3>
              <PolicyP>
                Certiva reserves the right to suspend or terminate your account and revoke your
                credentials at any time, with or without notice, if:
              </PolicyP>
              <PolicyList
                items={[
                  "You violate any provision of these Terms of Service",
                  "You provide false or fraudulent information during registration or verification",
                  "Your account is associated with fraudulent, abusive, or illegal activity",
                  "Certiva is required to do so by law or court order",
                ]}
              />

              <PolicyH3>Effect of Termination</PolicyH3>
              <PolicyP>Upon termination of your account:</PolicyP>
              <PolicyList
                items={[
                  "Your access to the Certiva platform will be immediately revoked",
                  "All active credentials will be suspended or revoked",
                  "Your credential listing in the public registry will be updated to reflect the revoked status",
                  "Your personal data will be handled in accordance with our Privacy Policy and applicable data retention obligations",
                ]}
              />
            </PolicySection>

            <PolicySection id="governing" title="Governing Law">
              <PolicyP>
                These Terms of Service are governed by and construed in accordance with
                applicable law. Any disputes arising from these terms or your use of the Certiva
                platform shall be resolved through good-faith negotiation between the parties.
              </PolicyP>
              <PolicyP>
                If a dispute cannot be resolved through negotiation, it shall be submitted to
                binding arbitration. You agree to resolve disputes individually and not as part of
                any class action or representative proceeding.
              </PolicyP>
              <PolicyP>
                If any provision of these terms is found to be unenforceable, the remaining
                provisions will continue in full force and effect.
              </PolicyP>
            </PolicySection>

            <PolicySection id="contact-terms" title="Contact Us">
              <PolicyP>
                If you have questions about these Terms of Service, please contact us:
              </PolicyP>

              <div className="flex flex-col gap-3">
                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    Legal Inquiries
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-primary">support@certiva.space</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    Terms of service and legal questions
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    General Support
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-primary">support@certiva.space</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    Account and application questions
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-surface-white px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]">
                    Response Time
                  </p>
                  <p className="mt-1.5 text-[15px] font-medium text-heading">Within 48 hours</p>
                  <p className="mt-1 text-[13px] text-[#64748B]">
                    On business days for legal inquiries
                  </p>
                </div>
              </div>
            </PolicySection>

            <AgreementBanner />
          </div>
        </div>
      </section>
    </>
  );
}
