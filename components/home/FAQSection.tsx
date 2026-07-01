import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "What is an IRN?",
    a: "An Identity Reference Number is Certiva's verification credential for individuals. It confirms a government ID, a live selfie capture, and contact details have been reviewed and approved.",
  },
  {
    q: "What is a BRN?",
    a: "A Business Reference Number verifies a registered business entity — its registration documents, ownership, and contact information — and bundles an IRN for the owner if they don't already hold one.",
  },
  {
    q: "What is TMV?",
    a: "Trusted Merchant Verification confirms a seller's business address, bank ownership, and (where applicable) tax registration, building on an underlying IRN and BRN.",
  },
  {
    q: "How long does verification take?",
    a: "Certiva uses AI-assisted verification. Most applications are processed within a few business days, depending on document quality and queue volume.",
  },
  {
    q: "Can anyone search my personal information?",
    a: "No. The public registry only accepts a credential number and returns type, status, and issue date — never your name, email, phone, or documents.",
  },
  {
    q: "What documents are accepted?",
    a: "Passports, driver's licenses, national ID cards, and residence permits for identity; business registration certificates and equivalents for businesses. Requirements vary slightly by country.",
  },
  {
    q: "Does Certiva store my personal documents?",
    a: "Certiva uses your submitted documents only for the verification process. Once verified, your credential number is what you share — not your documents. Our systems are built to minimize data exposure at every step.",
  },
  {
    q: "How does Certiva verify my information?",
    a: "Certiva's verification engine cross-references your submitted information against trusted data issuers and document registries. This AI-assisted process ensures accuracy without exposing your data to unnecessary parties.",
  },
  {
    q: "Can I use my Certiva credential instead of uploading documents to other platforms?",
    a: "Yes — that is exactly what Certiva is built for. Share your IRN, BRN, or TMV credential number with any platform that accepts Certiva credentials. They get verified proof of legitimacy. You share nothing else.",
  },
];

export function FAQSection() {
  return (
    <section id="faq" className="bg-section-alt px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-2xl">
        <h2 className="text-center text-[28px] font-semibold tracking-tightest text-heading lg:text-[32px]">
          Frequently Asked Questions
        </h2>

        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map((faq) => (
            <AccordionItem key={faq.q} value={faq.q}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
