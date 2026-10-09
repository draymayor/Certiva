# architecture.md — Certiva Technical Architecture

## Stack Overview

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Backend | Next.js API Routes (server actions) |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| File Storage | Supabase Storage |
| Email | Resend |
| Deployment | Vercel |
| Camera / Selfie | Browser MediaDevices API (no SDK) |
| Payments | Stripe (placeholder in V1 — admin manual override supported) |

---

## Project Structure

```
certiva/
├── app/
│   ├── (public)/              # Public-facing pages
│   │   ├── page.tsx           # Homepage
│   │   ├── verify/            # Public credential lookup
│   │   ├── about/
│   │   ├── pricing/
│   │   └── auth/
│   │       ├── login/
│   │       └── register/
│   ├── (dashboard)/           # Authenticated user area
│   │   ├── dashboard/
│   │   ├── apply/
│   │   │   ├── irn/
│   │   │   ├── brn/
│   │   │   └── tmv/
│   │   ├── credentials/
│   │   └── settings/
│   ├── (admin)/               # Admin panel
│   │   ├── admin/
│   │   │   ├── applications/
│   │   │   ├── credentials/
│   │   │   ├── users/
│   │   │   └── settings/
│   └── api/
│       ├── applications/
│       ├── credentials/
│       ├── verify/
│       └── webhooks/
├── components/
│   ├── ui/                    # shadcn/ui base components
│   ├── shared/                # Shared across public + dashboard
│   ├── dashboard/             # Dashboard-specific components
│   ├── admin/                 # Admin-specific components
│   └── verify/                # Verification flow components
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── middleware.ts
│   ├── resend/
│   │   └── emails.ts
│   ├── stripe/
│   │   └── client.ts          # Placeholder
│   └── utils/
│       ├── credentials.ts     # Credential number generation
│       └── certificates.ts    # Certificate generation
├── types/
│   └── index.ts
└── middleware.ts
```

---

## Database Schema

### `users` (managed by Supabase Auth + extended profile)

```sql
-- Extended profile table linked to auth.users
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  country TEXT,
  date_of_birth DATE,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `applications`

```sql
CREATE TABLE applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('irn', 'brn', 'tmv')),
  status TEXT DEFAULT 'pending' CHECK (
    status IN ('pending', 'in_review', 'more_info_required', 'approved', 'rejected', 'suspended')
  ),
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
  payment_amount NUMERIC(10, 2),
  payment_reference TEXT,
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES profiles(id),
  admin_notes TEXT,
  rejection_reason TEXT,
  more_info_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `irn_applications`

```sql
CREATE TABLE irn_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE NOT NULL,
  full_name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  country TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  id_document_type TEXT NOT NULL CHECK (
    id_document_type IN ('passport', 'drivers_license', 'national_id', 'residence_permit')
  ),
  id_document_path TEXT NOT NULL,    -- Supabase Storage path
  selfie_path TEXT NOT NULL,         -- Supabase Storage path (browser camera capture)
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `brn_applications`

```sql
CREATE TABLE brn_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE NOT NULL,
  business_name TEXT NOT NULL,
  business_type TEXT NOT NULL,
  registration_country TEXT NOT NULL,
  registration_number TEXT NOT NULL,
  business_email TEXT NOT NULL,
  business_phone TEXT NOT NULL,
  business_website TEXT,
  owner_full_name TEXT NOT NULL,
  registration_document_path TEXT NOT NULL,  -- Supabase Storage path
  ownership_document_path TEXT,              -- Supabase Storage path
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `tmv_applications`

```sql
CREATE TABLE tmv_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE NOT NULL,
  trading_name TEXT,
  product_type TEXT NOT NULL,
  sales_channel TEXT NOT NULL,
  business_address TEXT NOT NULL,
  address_proof_path TEXT NOT NULL,          -- Supabase Storage path
  bank_statement_path TEXT NOT NULL,         -- Supabase Storage path
  tax_document_path TEXT,                    -- Supabase Storage path (optional)
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `credentials`

```sql
CREATE TABLE credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  application_id UUID REFERENCES applications(id) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('irn', 'brn', 'tmv')),
  credential_number TEXT UNIQUE NOT NULL,   -- e.g., IRN-X7K4-M9P2-Q8L1
  status TEXT DEFAULT 'active' CHECK (
    status IN ('active', 'suspended', 'revoked', 'expired')
  ),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,                   -- NULL = indefinite
  suspended_at TIMESTAMPTZ,
  suspended_reason TEXT,
  certificate_path TEXT,                    -- Supabase Storage path for PDF
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### `activity_log`

```sql
CREATE TABLE activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES applications(id),
  credential_id UUID REFERENCES credentials(id),
  user_id UUID REFERENCES profiles(id),
  action TEXT NOT NULL,
  performed_by UUID REFERENCES profiles(id),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## Supabase Storage Buckets

| Bucket | Purpose | Access |
|--------|---------|--------|
| `id-documents` | Government ID uploads | Private (admin only) |
| `selfies` | Browser-captured selfie images | Private (admin only) |
| `business-docs` | Business registration documents | Private (admin only) |
| `certificates` | Issued PDF certificates | Private (user + admin) |

All uploaded files follow this naming convention:

```
{bucket}/{user_id}/{application_id}/{filename}
```

---

## Authentication & Authorization

### Auth Provider
Supabase Auth (email + password)

### Route Protection

| Route | Access |
|-------|--------|
| `/` | Public |
| `/verify` | Public |
| `/about`, `/pricing` | Public |
| `/auth/login`, `/auth/register` | Public (redirect if logged in) |
| `/dashboard/*` | Authenticated users only |
| `/apply/*` | Authenticated users + payment confirmed |
| `/credentials/*` | Authenticated users only |
| `/admin/*` | Admin and Super Admin only |

### Middleware
Next.js middleware checks Supabase session and role on every request.

---

## Credential Number Generation

```typescript
// lib/utils/credentials.ts

function generateSegment(length: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // No ambiguous chars (0, O, I, 1)
  return Array.from({ length }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}

export function generateCredentialNumber(type: 'IRN' | 'BRN' | 'TMV'): string {
  return `${type}-${generateSegment(4)}-${generateSegment(4)}-${generateSegment(4)}`;
}
```

Uniqueness is enforced via the `UNIQUE` constraint on `credentials.credential_number`.
On collision, retry generation (extremely rare).

---

## Face Capture Implementation

No third-party KYC SDK is used in Version 1.

```typescript
// components/verify/SelfieCapture.tsx

// 1. Request camera access via navigator.mediaDevices.getUserMedia
// 2. Stream video to a <video> element
// 3. On "Capture" button click:
//    - Draw current video frame to a <canvas>
//    - Convert canvas to Blob (image/jpeg)
//    - Upload Blob to Supabase Storage under /selfies bucket
// 4. Show preview of captured image
// 5. Allow "Retake" before final submission
```

---

## Email System (Resend)

All emails are sent via Resend from `noreply@certiva.space` (or configured domain).

### Email Templates

| Template | Trigger |
|----------|---------|
| `welcome` | User registration |
| `application-submitted` | Application submitted |
| `more-info-required` | Admin requests more info |
| `approved` | Application approved, credential issued |
| `rejected` | Application rejected |
| `suspended` | Credential suspended |
| `expired-documentation` | Document expiry reminder |

---

## Public Verification API

```
GET /api/verify?credential=IRN-X7K4-M9P2-Q8L1
```

**Response (found + active):**
```json
{
  "found": true,
  "credential_number": "IRN-X7K4-M9P2-Q8L1",
  "type": "IRN",
  "status": "active",
  "issued_at": "2025-01-15T00:00:00Z",
  "expires_at": null
}
```

**Response (not found):**
```json
{
  "found": false,
  "message": "Credential not found"
}
```

**Response (suspended):**
```json
{
  "found": true,
  "status": "suspended",
  "message": "This credential has been suspended"
}
```

---

## Key Application API Routes

```
POST   /api/applications/create         - Start new application
GET    /api/applications/:id            - Get application status
PATCH  /api/applications/:id/status     - Admin: update status
POST   /api/applications/:id/documents  - Upload document(s)
GET    /api/credentials                 - Get user's credentials
GET    /api/credentials/:id/certificate - Download certificate PDF
GET    /api/verify                      - Public credential lookup
```

---

## Environment Variables

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Resend
RESEND_API_KEY=

# Stripe (placeholder for V1)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# App
NEXT_PUBLIC_APP_URL=https://certiva.space
```

---

## Deployment

| Service | Purpose |
|---------|---------|
| Vercel | Frontend + API Routes hosting |
| Supabase | Database, Auth, Storage |
| Resend | Email delivery |

---

## Version 1 Technical Constraints

- No mobile app (web only, must be mobile-responsive)
- No real-time features required (polling is acceptable for status updates)
- No automated document verification (all manual)
- Payments: Stripe integration stubbed but not live in V1 — admin can manually mark `payment_status = 'paid'`
- Certificate generation: On-screen HTML certificate in V1, PDF export as stretch goal
