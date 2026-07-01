# implementation-plan.md — Certiva Build Order (First to Last)

Granular task sequence underneath `roadmap.md`. Each numbered item is roughly one PR-sized unit of work. Nothing here should be started until this plan is approved.

---

### 1. Scaffold & Tooling
1. `npx create-next-app` (App Router, TypeScript, Tailwind) → `certiva/`
2. Install + configure shadcn/ui; set theme tokens (colors, radii, shadows) from `design-principles.md`
3. Add Inter font, base Tailwind config (type scale, spacing scale)
4. Set up `.env.local` with all vars from `architecture.md`
5. Create Supabase project; run schema + RLS SQL from `database-schema.md`
6. Create Storage buckets (`id-documents`, `selfies`, `business-docs`, `certificates`) + storage policies
7. `lib/supabase/client.ts`, `server.ts`, `middleware.ts` helpers

### 2. Auth Foundation
8. `middleware.ts` — session check + route-group protection per `page-map.md`
9. `/auth/register` page + Supabase sign-up + `profiles` trigger verification
10. `/auth/login` page
11. Logout action
12. `(dashboard)` and `(admin)` layout shells with nav (sidebar per design-principles.md)
13. Welcome email via Resend on registration

### 3. Profile & Settings
14. `/settings` page — view/edit `full_name`, `phone`, `country`, `date_of_birth`
15. Role-based redirect logic (admin → can still see `/dashboard`? confirm: admins use `/admin`, but still have a `profiles` row — decide if they need a user dashboard too; default: yes, same account can be both)

### 4. Credential Number Generation & Shared Utilities
16. `lib/utils/credentials.ts` — `generateCredentialNumber()` + collision retry against `credentials` table
17. `lib/resend/emails.ts` — templates: welcome, application-submitted, more-info-required, approved, rejected, suspended, expired-documentation
18. `components/shared/StatusPill.tsx`, `VerifiedBadge.tsx` per design-principles.md spec

### 5. IRN Flow — Application Side
19. `applications` + `irn_applications` tables already created in step 5; build `POST /api/applications/create`
20. Payment/checkout step UI (Stripe placeholder — single "Pay $49" button that, in V1, either calls a stubbed Stripe flow or shows "awaiting admin confirmation")
21. Multi-step form shell: progress indicator ("Step X of N"), step state management
22. Step: applicant info form (full name, DOB, country, phone, email pre-filled from account)
23. Step: ID document upload (type selector + file upload to `id-documents`)
24. `components/verify/SelfieCapture.tsx` — `getUserMedia` → video preview → Capture → canvas → blob → upload to `selfies`, with Retake
25. Step: review screen (no auto-submit)
26. Submit → `applications.status = 'pending'`, `irn_applications` row created, confirmation email sent
27. `/apply/[type]/status/[applicationId]` status tracker page

### 6. IRN Flow — Admin Side
28. `/admin/applications` — table + status filter tabs, search
29. `/admin/applications/[id]` — two-column detail (documents/selfie left, actions/notes right)
30. `PATCH /api/applications/:id/status` — handles `in_review`, `more_info_required`, `approved`, `rejected`
31. On `approved`: generate credential number, insert into `credentials`, generate on-screen certificate, send approved email
32. On `more_info_required` / `rejected`: send respective emails
33. Admin notes field (internal, not user-visible)
34. `activity_log` writes on every status transition

### 7. Credentials & Certificates (User Side)
35. `/credentials` — list page with status pills
36. `/credentials/[id]` — certificate component per `design-principles.md` layout (logo, QR code, credential number, status, issue date, watermark, signature block)
37. QR code generation linking to `/verify?credential=...`
38. `/dashboard` overview wiring (real data: credential cards, application activity, empty state)

### 8. Public Verification Registry
39. `GET /api/verify` — service-role query, returns only `{found, type, credential_number, status, issued_at, expires_at}` or not-found/suspended messages
40. `/verify` page — search bar + result card states (active / suspended / not found)

**Checkpoint: IRN is fully functional end-to-end. This is the reference implementation BRN and TMV will mirror.**

### 9. BRN Flow
41. `brn_applications` table (already created step 5)
42. IRN-prerequisite check service (`lib/utils/prerequisites.ts`): does user hold an active IRN?
43. `/apply/brn` multi-step form: conditionally injects IRN sub-steps (reusing components from step 22-24) before business info step
44. Business info form + document uploads (`business-docs` bucket)
45. Extend `PATCH /api/applications/:id/status` approval branch: issue IRN (if newly required) and BRN together, two certificates if applicable
46. Admin review UI: confirm BRN documents render correctly alongside any bundled IRN documents

### 10. TMV Flow
47. `tmv_applications` table (already created step 5)
48. Extend prerequisite service to resolve 0/1/2 missing credentials (IRN, BRN)
49. `/apply/tmv` multi-step form: conditionally injects IRN and/or BRN sub-steps, then merchant info, address proof, bank statement, optional tax doc uploads
50. Extend approval branch: issue any combination of IRN/BRN/TMV, all certificates generated, single email listing all issued credentials

### 11. Admin Panel Completeness
51. `/admin` dashboard — pending count, quick stats
52. `/admin/credentials` + `/admin/credentials/[id]` — suspend/reinstate (admin), revoke (super admin only)
53. `/admin/users` + `/admin/users/[id]` — search, profile view, flag account
54. `/admin/admins` (super admin) — create/remove/promote admin accounts
55. `/admin/settings` (super admin) — platform-wide stats, data export
56. Duplicate-application flagging (one active IRN/BRN/TMV per entity rule)

### 12. Marketing Pages
57. `/` homepage to spec (hero, feature grid, trust signals, no decorative noise)
58. `/about`
59. `/pricing`

### 13. Polish Pass
60. Full responsive QA across mobile/tablet/desktop breakpoints
61. Mobile camera capture verification (real device test, not just desktop browser)
62. Accessibility pass: contrast, focus rings, labels, ARIA live regions for form errors
63. Loading/empty/error state pass — no spinners that look cheap, all states have purposeful copy

### 14. Stretch
64. Server-side PDF certificate generation
65. Stripe live integration (replace placeholder) — only if scoped in beyond V1

---

## Sequencing Rationale
- **IRN before BRN/TMV** because BRN and TMV are supersets of the IRN flow (prerequisite bundling) — building IRN first means BRN/TMV become composition work, not new patterns.
- **Admin review pipeline built alongside IRN, not after** — credential issuance can't be tested without it, and the same pipeline is reused unchanged for BRN/TMV.
- **Public registry after credentials exist** — there's nothing to look up until Phase IRN issues a real credential.
- **Admin panel completeness (users, super admin tools) deferred to phase 11** — these aren't required to prove the core verify → issue loop, and are easier to build once all three credential types exist to manage.
- **Marketing pages deliberately late** — they have no functional dependencies and the design system will already be proven out by dashboard/admin UI by that point.
