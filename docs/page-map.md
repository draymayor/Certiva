# page-map.md — Certiva Route & Page Map

Every route in the app, what it renders, who can access it, and which route group it belongs to (per `architecture.md` project structure).

---

## `(public)` — no auth required

| Route | Renders | Access |
|-------|---------|--------|
| `/` | Homepage: hero (headline + subline + single CTA), animated verification badge mockup, 3-column feature grid (IRN/BRN/TMV explainer), trust signals | Public |
| `/about` | Company overview, mission, vision, trust message | Public |
| `/pricing` | IRN $49 / BRN $99 / TMV $119 cards, what's included per tier, no-refunds notice | Public |
| `/verify` | Public registry: single centered search bar, result card (Active / Suspended / Not Found states), no PII ever shown | Public |
| `/auth/login` | Login form (email + password) | Public; redirects to `/dashboard` if already authenticated |
| `/auth/register` | Registration form (email, password, basic profile fields) | Public; redirects to `/dashboard` if already authenticated |

---

## `(dashboard)` — authenticated users only

| Route | Renders | Access |
|-------|---------|--------|
| `/dashboard` | Overview: credential cards with status pills, recent application activity, empty state + "Apply" CTA if nothing yet | Authenticated |
| `/apply/irn` | Multi-step IRN application: 1) payment/checkout step, 2) applicant info form, 3) ID document upload, 4) selfie capture, 5) review, 6) submit | Authenticated; payment confirmed before form steps unlock |
| `/apply/brn` | Multi-step BRN application: conditionally includes IRN sub-steps if user has no active IRN, then business info + document uploads, review, submit | Authenticated; payment confirmed |
| `/apply/tmv` | Multi-step TMV application: conditionally includes IRN and/or BRN sub-steps, then merchant info + address/bank/tax uploads, review, submit | Authenticated; payment confirmed |
| `/apply/[type]/status/[applicationId]` | Read-only application status tracker (Pending / In Review / More Info Required / Approved / Rejected) with resubmission entry point when more-info is required | Authenticated; owner only |
| `/credentials` | "My Credentials" list — all issued credentials with status, type, issue date | Authenticated |
| `/credentials/[id]` | Single credential detail + on-screen certificate (downloadable as PDF in Phase 8, shareable link to `/verify?credential=...`) | Authenticated; owner only |
| `/settings` | Profile edit (full name, phone, country, DOB), account/password management | Authenticated; owner only |

---

## `(admin)` — admin and super_admin only

| Route | Renders | Access |
|-------|---------|--------|
| `/admin` | Admin dashboard: pending-queue count, quick stats | Admin, Super Admin |
| `/admin/applications` | Applications table with status filter tabs (Pending / In Review / More Info / Approved / Rejected); search | Admin, Super Admin |
| `/admin/applications/[id]` | Two-column application detail: documents + selfie (left), status actions + internal notes (right) | Admin, Super Admin |
| `/admin/credentials` | All issued credentials, searchable, with suspend/reinstate actions | Admin, Super Admin |
| `/admin/credentials/[id]` | Credential detail: status history, suspend/reinstate (admin), revoke (super admin only) | Admin, Super Admin (revoke: Super Admin only) |
| `/admin/users` | User search/list with role and verification status | Admin, Super Admin |
| `/admin/users/[id]` | User detail: profile, applications, credentials, flag/note actions | Admin, Super Admin |
| `/admin/admins` | Manage admin accounts (create/remove/promote) | Super Admin only |
| `/admin/settings` | Platform-wide stats, data export | Super Admin only (read-only stats may be visible to Admin) |

---

## `api/` — server routes (not pages, no UI)

| Route | Purpose | Access |
|-------|---------|--------|
| `POST /api/applications/create` | Start a new application (after payment) | Authenticated |
| `GET /api/applications/:id` | Get application status | Authenticated owner or admin |
| `PATCH /api/applications/:id/status` | Update application status, triggers credential issuance + email on approval | Admin, Super Admin |
| `POST /api/applications/:id/documents` | Upload document(s)/selfie to Storage | Authenticated owner |
| `GET /api/credentials` | Get current user's credentials | Authenticated |
| `GET /api/credentials/:id/certificate` | Render/download certificate (PDF in Phase 8) | Authenticated owner or admin |
| `GET /api/verify` | Public credential lookup (service-role, PII-free response) | Public |
| `POST /api/webhooks/stripe` | Payment confirmation webhook (placeholder until Stripe goes live) | Stripe only (signature-verified) |

---

## Middleware (`middleware.ts`)

Runs on every request matching `/dashboard/*`, `/apply/*`, `/credentials/*`, `/settings/*`, `/admin/*`:
1. Reads Supabase session.
2. No session → redirect to `/auth/login`.
3. `/admin/*` → also checks `profiles.role IN ('admin','super_admin')`; otherwise redirect to `/dashboard`.
4. `/admin/admins`, `/admin/settings` (write actions) → also checks `role = 'super_admin'`.
