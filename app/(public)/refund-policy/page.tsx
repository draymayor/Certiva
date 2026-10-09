import Link from "next/link";

import {
  PolicySection,
  PolicyP,
  PolicyH3,
  PolicyList,
  PolicyHighlight,
} from "@/components/privacy/PolicyElements";

export const metadata = {
  title: "Refund Policy | Certiva",
  description:
    "How refunds work at Certiva: when a verification fee can be refunded, how to request one, and how refunds are paid.",
};

export default function RefundPolicyPage() {
  return (
    <>
      {/* HERO */}
      <section className="bg-section-alt px-6 py-14 sm:py-20">
        <div className="mx-auto max-w-[860px]">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
            Legal
          </span>
          <h1 className="mt-4 text-[30px] font-bold tracking-tightest text-heading sm:text-[32px] lg:text-[48px]">
            Refund Policy
          </h1>
          <p className="mt-4 max-w-[560px] text-[15px] leading-[1.7] text-body sm:text-[17px]">
            Certiva credentials are digital and issued once. This page explains when a
            verification fee can be refunded and how to ask for one.
          </p>
          <p className="mt-6 text-sm text-[#94A3B8]">Last updated: October 2026</p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="bg-warm-white px-6 py-12 sm:px-6 lg:px-16">
        <div className="mx-auto max-w-[860px]">
          <PolicySection id="nature" title="Digital, One-Time Credentials">
            <PolicyP>
              Every Certiva credential (IRN, BRN and TMV) is a digital product. You pay a single
              one-time fee, we review your application, and once approved the credential is
              issued to your account and listed in the public registry.
            </PolicyP>
            <PolicyP>
              Because a credential is delivered digitally and cannot be returned once it exists,
              refunds are handled differently from physical goods. The rules below apply to every
              verification fee.
            </PolicyP>
          </PolicySection>

          <PolicySection id="eligible" title="When You Can Get a Refund">
            <PolicyP>You are eligible for a refund of your verification fee if either of these applies:</PolicyP>
            <PolicyList
              items={[
                "Your application is rejected for reasons on Certiva's side, such as a processing error, a system fault, or a review mistake that is not caused by your documents or information",
                "You ask for a refund before our review of your application has begun",
              ]}
            />
            <PolicyHighlight>
              Refunds are not available when an application is rejected because of the
              information or documents you submitted, for example unreadable, expired, altered
              or mismatched documents.
            </PolicyHighlight>
          </PolicySection>

          <PolicySection id="request" title="How to Request a Refund">
            <PolicyP>
              Refund requests are made through our{" "}
              <Link href="/contact" className="font-medium text-primary underline">
                Contact page
              </Link>
              . Choose Application Support, include your application ID and the email address on
              your account, and tell us why you are asking for a refund.
            </PolicyP>
            <PolicyHighlight>
              Requests must reach us within 14 days of your payment. Requests made after 14 days
              cannot be accepted.
            </PolicyHighlight>

            <PolicyH3>What Happens Next</PolicyH3>
            <PolicyP>
              We review each request and reply by email. If your request is approved, your
              application is closed and the refund is processed. We aim to respond within 24 to
              48 hours.
            </PolicyP>
          </PolicySection>

          <PolicySection id="issued" title="After a Credential Is Issued">
            <PolicyP>
              Once a credential has been issued, the verification fee is non-refundable. This
              includes credentials that are later suspended or revoked, and accounts that are
              closed after issuance.
            </PolicyP>
          </PolicySection>

          <PolicySection id="method" title="How Refunds Are Paid">
            <PolicyP>
              Approved refunds are returned to the original payment method used for the
              payment. The time it takes to appear depends on your payment provider, and Certiva
              cannot speed it up once the refund has been sent.
            </PolicyP>
          </PolicySection>

          <PolicySection id="contact-refunds" title="Questions">
            <PolicyP>
              If you are not sure whether your situation qualifies, write to us before you
              decide. You can reach support through the{" "}
              <Link href="/contact" className="font-medium text-primary underline">
                Contact page
              </Link>{" "}
              or at support@certiva.space.
            </PolicyP>
          </PolicySection>
        </div>
      </section>
    </>
  );
}
