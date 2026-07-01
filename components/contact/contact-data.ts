export type ReasonId = "application" | "partnership" | "privacy" | "general";

export const REASONS: { id: ReasonId; title: string; description: string }[] = [
  {
    id: "application",
    title: "Application Support",
    description: "Questions about your verification application or credential status",
  },
  {
    id: "partnership",
    title: "Partnership Inquiry",
    description: "Integrate Certiva credentials into your platform or marketplace",
  },
  {
    id: "privacy",
    title: "Privacy & Data",
    description: "Data access requests, deletion requests, or privacy complaints",
  },
  {
    id: "general",
    title: "General Question",
    description: "Anything else — we are happy to help",
  },
];

type InfoBlock =
  | { type: "simple"; label: string; value: string; sub?: string }
  | { type: "list"; label: string; items: { title: string; desc: string }[] };

export const INFO_PANELS: Record<
  ReasonId,
  { heading: string; body: string; blocks: InfoBlock[] }
> = {
  application: {
    heading: "We are here to help",
    body: "If you have questions about your verification application, need to check your credential status, or want to understand what happens next — send us a message and we will get back to you within 24–48 hours.",
    blocks: [
      { type: "simple", label: "RESPONSE TIME", value: "24–48 hours", sub: "on business days" },
      { type: "simple", label: "SUPPORT EMAIL", value: "support@certiva.space" },
    ],
  },
  partnership: {
    heading: "Partner With Certiva",
    body: "Certiva is building a global network of platforms that use verified credentials instead of collecting raw user data. If your marketplace, platform, or product aligns with our privacy-first mission, we want to hear from you.",
    blocks: [
      {
        type: "list",
        label: "WHAT WE OFFER",
        items: [
          {
            title: "Credential API Access",
            desc: "Verify credentials programmatically in your onboarding flow",
          },
          {
            title: "Co-marketing Opportunities",
            desc: "Be listed as a Certiva-verified platform partner",
          },
          {
            title: "Priority Support",
            desc: "Dedicated account support for platform partners",
          },
        ],
      },
      { type: "simple", label: "PARTNERSHIPS EMAIL", value: "support@certiva.space" },
    ],
  },
  privacy: {
    heading: "Your Privacy Matters",
    body: "Certiva is committed to handling your data with the highest standards. If you want to access, correct, or delete your data — or if you have a complaint about how your information was handled — we will respond within 30 days as required by applicable privacy regulations.",
    blocks: [
      {
        type: "list",
        label: "WE HANDLE",
        items: [
          { title: "Data Access Request", desc: "Get a copy of your data" },
          { title: "Data Deletion Request", desc: "Remove your data from our systems" },
          { title: "Correction Request", desc: "Update incorrect information" },
          { title: "Privacy Complaint", desc: "Report a privacy concern" },
        ],
      },
      { type: "simple", label: "PRIVACY EMAIL", value: "support@certiva.space" },
    ],
  },
  general: {
    heading: "Ask Us Anything",
    body: "Not sure where your question fits? Send it here. Our team reviews every message and will route it to the right person.",
    blocks: [
      { type: "simple", label: "RESPONSE TIME", value: "24–48 hours", sub: "on business days" },
      { type: "simple", label: "EMAIL", value: "support@certiva.space" },
    ],
  },
};

export type FormField = {
  name: string;
  label: string;
  type: "text" | "email" | "url" | "select" | "textarea";
  placeholder?: string;
  options?: string[];
  optional?: boolean;
  rows?: number;
};

export const FORMS: Record<
  ReasonId,
  { heading: string; fields: FormField[]; submitLabel: string; emailField: string }
> = {
  application: {
    heading: "Send a Support Request",
    emailField: "email",
    fields: [
      { name: "fullName", label: "Full Name", type: "text", placeholder: "Your full name" },
      {
        name: "email",
        label: "Email Address",
        type: "email",
        placeholder: "Email linked to your Certiva account",
      },
      {
        name: "credentialType",
        label: "Credential Type",
        type: "select",
        options: ["Select credential type", "IRN", "BRN", "TMV", "Not yet verified"],
      },
      {
        name: "applicationId",
        label: "Application ID",
        type: "text",
        placeholder: "Found in your dashboard e.g. APP-XXXXX",
        optional: true,
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
        rows: 5,
        placeholder:
          "Describe your question or issue in detail. Include any error messages you received.",
      },
    ],
    submitLabel: "Send Support Request →",
  },
  partnership: {
    heading: "Tell Us About Your Platform",
    emailField: "businessEmail",
    fields: [
      { name: "fullName", label: "Full Name", type: "text", placeholder: "Your full name" },
      { name: "companyName", label: "Company Name", type: "text", placeholder: "Your company name" },
      {
        name: "companyWebsite",
        label: "Company Website",
        type: "url",
        placeholder: "https://yourcompany.com",
      },
      { name: "businessEmail", label: "Business Email", type: "email", placeholder: "you@company.com" },
      {
        name: "platformType",
        label: "Platform Type",
        type: "select",
        options: [
          "Select platform type",
          "Marketplace",
          "Fintech Platform",
          "E-learning Platform",
          "HR & Recruitment",
          "Other",
        ],
      },
      {
        name: "mau",
        label: "Monthly Active Users",
        type: "select",
        options: ["Select range", "Under 1,000", "1,000–10,000", "10,000–100,000", "100,000+"],
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
        rows: 5,
        placeholder:
          "Tell us about your platform, how you plan to use Certiva credentials, and what you are looking for in a partnership.",
      },
    ],
    submitLabel: "Send Partnership Request →",
  },
  privacy: {
    heading: "Submit a Privacy Request",
    emailField: "email",
    fields: [
      { name: "fullName", label: "Full Name", type: "text", placeholder: "Your full name" },
      {
        name: "email",
        label: "Email Address",
        type: "email",
        placeholder: "Email linked to your Certiva account",
      },
      {
        name: "requestType",
        label: "Request Type",
        type: "select",
        options: [
          "Select request type",
          "Data Access Request",
          "Data Deletion Request",
          "Correction Request",
          "Privacy Complaint",
          "Legal Inquiry",
        ],
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
        rows: 5,
        placeholder:
          "Describe your request in detail. For deletion requests, confirm the email address linked to your account.",
      },
    ],
    submitLabel: "Send Privacy Request →",
  },
  general: {
    heading: "Send Us a Message",
    emailField: "email",
    fields: [
      { name: "fullName", label: "Full Name", type: "text", placeholder: "Your full name" },
      { name: "email", label: "Email Address", type: "email", placeholder: "you@email.com" },
      {
        name: "subject",
        label: "Subject",
        type: "text",
        placeholder: "What is your question about?",
      },
      {
        name: "message",
        label: "Message",
        type: "textarea",
        rows: 6,
        placeholder:
          "Write your message here. We read every message and will get back to you within 48 hours.",
      },
    ],
    submitLabel: "Send Message →",
  },
};

export const QUICK_LINKS = [
  {
    left: "Need to check your application status?",
    right: "Go to dashboard →",
    href: "/dashboard",
  },
  {
    left: "Want to verify a credential?",
    right: "Verify now →",
    href: "/verify",
  },
  {
    left: "Have questions about pricing?",
    right: "See pricing FAQ →",
    href: "/pricing",
  },
  {
    left: "Want to learn how Certiva works?",
    right: "Read our blog →",
    href: "/blog",
  },
];
