# roadmap.md — Certiva Build Roadmap

Phased build order for Version 1. Each phase produces a working, demoable slice. Phases are sequential — later phases assume earlier ones are functionally complete (not necessarily pixel-polished).

---

## Phase 0 — Project Foundation
- Next.js 14 App Router project scaffold, Tailwind + shadcn/ui installed and themed (colors, type scale, radii from design-principles.md)
- Supabase project created; env vars wired (`NEXT_PUBLIC_SUPABASE_URL`, anon key, service role key)
- `profiles` table + auth trigger (auto-create profile row on signup)
- Base layout shells for `(public)`, `(dashboard)`, `(admin)` route groups
- Supabase client helpers: `lib/supabase/client.ts`, `server.ts`, `middleware.ts`
- Middleware: session check + role-based route protection

**Exit criteria:** A user can sign up, log in, log out, and land on an empty dashboard. Admin routes are blocked for non-admins.

---

## Phase 1 — Auth & Profile
- Register / login pages (email + password via Supabase Auth)
- Profile fields captured at signup or in settings (full name, phone, country, DOB)
- Settings page: view/edit profile
- Welcome email on registration (Resend)

**Exit criteria:** Full auth loop works end-to-end with a real email sent.

---

## Phase 2 — IRN Flow (the template for BRN/TMV)
This is the most important phase — it establishes the application → payment → documents → admin review → credential issuance pattern that BRN and TMV reuse.

- `applications` + `irn_applications` tables and RLS
- Pricing/checkout step (Stripe placeholder — "mark as paid" admin override path wired from day one)
- Multi-step application form (info → ID upload → selfie capture → review → submit)
- Browser camera selfie capture component (`getUserMedia` → canvas → blob → Supabase Storage)
- Document upload to `id-documents` and `selfies` buckets
- Application submitted → status `pending`, confirmation email
- Admin: applications queue (filterable by status), application detail view, approve/reject/more-info actions
- Credential issuance on approval: generate unique `IRN-XXXX-XXXX-XXXX`, write to `credentials`
- On-screen HTML certificate (PDF export deferred to Phase 9)
- Status-change emails (more-info, approved, rejected)
- User dashboard: "My Credentials" card, application status pill

**Exit criteria:** A user can pay (or be marked paid), apply for IRN, get reviewed by an admin, and receive an issued credential + certificate + email.

---

## Phase 3 — BRN Flow
- `brn_applications` table and RLS
- IRN-prerequisite check (skip IRN steps if user already holds active IRN)
- Business form + document uploads (`business-docs` bucket)
- Reuse admin review/approval pipeline from Phase 2, extended to issue IRN+BRN together when bundled
- BRN credential issuance + certificate

**Exit criteria:** Both "already has IRN" and "needs IRN" paths issue correct credentials.

---

## Phase 4 — TMV Flow
- `tmv_applications` table and RLS
- IRN+BRN prerequisite resolution (0, 1, or 2 missing credentials handled in one flow)
- Address proof, bank ownership, tax doc uploads
- Reuse admin pipeline; issue any combination of IRN/BRN/TMV on approval
- TMV credential issuance + certificate

**Exit criteria:** All three credential bundling permutations work correctly.

---

## Phase 5 — Public Verification Registry
- `/verify` page: single search bar
- `GET /api/verify?credential=...` using service-role Supabase client (bypasses RLS, no PII returned)
- Result states: active, suspended, not found
- No name/email/phone/business-address ever rendered

**Exit criteria:** Anyone, logged out, can look up a credential number and get a privacy-safe result.

---

## Phase 6 — Admin Panel Completeness
- Users list/search (admin)
- Credential management: suspend/reinstate (admin), revoke (super admin)
- Super admin: manage admin accounts, platform-wide stats, data export
- Internal admin notes on applications
- Activity log wired to all state-changing actions

**Exit criteria:** Admin and super admin capabilities from product-rules.md are all reachable in the UI.

---

## Phase 7 — Polish & Responsiveness
- Full mobile pass (camera capture on mobile browsers, 44px touch targets, 48px inputs)
- Accessibility pass (contrast, focus states, labels, screen-reader error announcements)
- Empty states, loading states (non-cheap), error states
- Homepage / about / pricing marketing pages to design-principles.md spec

**Exit criteria:** Site meets the design-principles.md and accessibility bars across breakpoints.

---

## Phase 8 — Stretch: PDF Certificates
- Server-side PDF generation from the on-screen certificate
- Download + share-link wiring on certificate

**Exit criteria:** Certificates downloadable as PDF (stretch goal — not required for V1 launch per architecture.md).

---

## Explicitly Deferred (Out of Scope per product-rules.md)
Automated AI document verification, government API integrations, OVC, public API, marketplace trust solutions, i18n, mobile app, subscription billing.
