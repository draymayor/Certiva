# database-schema.md — Certiva Final Database Schema (Supabase / PostgreSQL)

This is the authoritative schema for Version 1, extending `architecture.md` with full Row Level Security. All tables live in the `public` schema. `auth.users` is managed by Supabase Auth.

---

## 0. Helper Functions (used by RLS policies)

Defined `SECURITY DEFINER` so policies can check role without recursive RLS evaluation on `profiles`.

```sql
CREATE OR REPLACE FUNCTION public.current_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT role FROM profiles WHERE id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'super_admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'super_admin'
  );
$$;
```

---

## 1. `profiles`

```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  phone TEXT,
  country TEXT,
  date_of_birth DATE,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin', 'super_admin')),
  is_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Auto-create profile row on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id) VALUES (NEW.id);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies
CREATE POLICY "profiles_select_own" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_select_admin" ON profiles
  FOR SELECT USING (is_admin());

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = 'user');
  -- users cannot change their own role

CREATE POLICY "profiles_update_admin" ON profiles
  FOR UPDATE USING (is_super_admin());
  -- only super_admin can change roles / flag accounts

-- No public INSERT policy: rows are created only via the trigger (SECURITY DEFINER bypasses RLS)
-- No DELETE policy: profiles are removed only via auth.users cascade
```

---

## 2. `applications`

```sql
CREATE TABLE applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('irn', 'brn', 'tmv')),
  status TEXT DEFAULT 'pending' CHECK (
    status IN ('pending', 'in_review', 'more_info_required', 'approved', 'rejected', 'suspended', 'expired_documentation')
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
  resubmission_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "applications_select_own" ON applications
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "applications_select_admin" ON applications
  FOR SELECT USING (is_admin());

CREATE POLICY "applications_insert_own" ON applications
  FOR INSERT WITH CHECK (user_id = auth.uid());

-- Users may only update their own application while it is still in a pre-review,
-- user-editable state (e.g. resubmitting after more-info-required), and may never
-- touch admin-controlled or status-progression fields directly.
CREATE POLICY "applications_update_own_draft" ON applications
  FOR UPDATE USING (
    user_id = auth.uid() AND status IN ('pending', 'more_info_required')
  )
  WITH CHECK (
    user_id = auth.uid()
    AND status IN ('pending', 'more_info_required')
    AND reviewed_by IS NULL
  );

CREATE POLICY "applications_update_admin" ON applications
  FOR UPDATE USING (is_admin());

-- No DELETE policy for any role: applications are immutable history (use status instead)
```

---

## 3. `irn_applications`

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
  id_document_path TEXT NOT NULL,
  selfie_path TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE irn_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "irn_applications_select_own" ON irn_applications
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "irn_applications_select_admin" ON irn_applications
  FOR SELECT USING (is_admin());

CREATE POLICY "irn_applications_insert_own" ON irn_applications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "irn_applications_update_own_draft" ON irn_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM applications a
      WHERE a.id = application_id AND a.user_id = auth.uid()
        AND a.status IN ('pending', 'more_info_required')
    )
  );

CREATE POLICY "irn_applications_update_admin" ON irn_applications
  FOR UPDATE USING (is_admin());
```

---

## 4. `brn_applications`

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
  registration_document_path TEXT NOT NULL,
  ownership_document_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE brn_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "brn_applications_select_own" ON brn_applications
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "brn_applications_select_admin" ON brn_applications
  FOR SELECT USING (is_admin());

CREATE POLICY "brn_applications_insert_own" ON brn_applications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "brn_applications_update_own_draft" ON brn_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM applications a
      WHERE a.id = application_id AND a.user_id = auth.uid()
        AND a.status IN ('pending', 'more_info_required')
    )
  );

CREATE POLICY "brn_applications_update_admin" ON brn_applications
  FOR UPDATE USING (is_admin());
```

---

## 5. `tmv_applications`

```sql
CREATE TABLE tmv_applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE NOT NULL,
  trading_name TEXT,
  product_type TEXT NOT NULL,
  sales_channel TEXT NOT NULL,
  business_address TEXT NOT NULL,
  address_proof_path TEXT NOT NULL,
  bank_statement_path TEXT NOT NULL,
  tax_document_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE tmv_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tmv_applications_select_own" ON tmv_applications
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "tmv_applications_select_admin" ON tmv_applications
  FOR SELECT USING (is_admin());

CREATE POLICY "tmv_applications_insert_own" ON tmv_applications
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM applications a WHERE a.id = application_id AND a.user_id = auth.uid())
  );

CREATE POLICY "tmv_applications_update_own_draft" ON tmv_applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM applications a
      WHERE a.id = application_id AND a.user_id = auth.uid()
        AND a.status IN ('pending', 'more_info_required')
    )
  );

CREATE POLICY "tmv_applications_update_admin" ON tmv_applications
  FOR UPDATE USING (is_admin());
```

---

## 6. `credentials`

The public registry (`/api/verify`) reads this table using the **service role key** server-side, never the anon key directly — so no anonymous SELECT policy is needed or wanted. This keeps PII-adjacent columns (`user_id`, `application_id`, `certificate_path`) unreachable from the client while still allowing a server route to expose the safe subset of fields (type, credential_number, status, issued_at, expires_at).

```sql
CREATE TABLE credentials (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  application_id UUID REFERENCES applications(id) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('irn', 'brn', 'tmv')),
  credential_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'active' CHECK (
    status IN ('active', 'suspended', 'revoked', 'expired')
  ),
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  suspended_at TIMESTAMPTZ,
  suspended_reason TEXT,
  certificate_path TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "credentials_select_own" ON credentials
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "credentials_select_admin" ON credentials
  FOR SELECT USING (is_admin());

-- Credentials are only ever created by the approval server action, running with
-- the service role key (which bypasses RLS entirely). No client-facing INSERT policy.

-- Regular admin: can suspend/reinstate only (cannot revoke)
CREATE POLICY "credentials_update_admin" ON credentials
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (status IN ('active', 'suspended'));

-- Super admin: full control including revoke
CREATE POLICY "credentials_update_super_admin" ON credentials
  FOR UPDATE USING (is_super_admin());

-- No DELETE policy for any role: credentials are revoked/suspended, never deleted
```

---

## 7. `activity_log`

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

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "activity_log_select_admin" ON activity_log
  FOR SELECT USING (is_admin());

-- Writes happen via server actions using the service role key (admin actions,
-- system events). No client-facing INSERT/UPDATE/DELETE policy for any role.
```

---

## 8. Storage Buckets & Policies

| Bucket | Purpose | Public |
|--------|---------|--------|
| `id-documents` | Government ID uploads | No |
| `selfies` | Browser-captured selfies | No |
| `business-docs` | Business/address/bank/tax documents | No |
| `certificates` | Issued PDF certificates | No |

All paths follow `{bucket}/{user_id}/{application_id}/{filename}`, so ownership can be checked from `storage.objects.name` via `split_part`.

```sql
-- id-documents
CREATE POLICY "id_documents_insert_own" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'id-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "id_documents_select_own" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'id-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "id_documents_select_admin" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'id-documents' AND is_admin()
  );

-- selfies (same shape as id-documents)
CREATE POLICY "selfies_insert_own" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'selfies' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "selfies_select_own" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'selfies' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "selfies_select_admin" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'selfies' AND is_admin()
  );

-- business-docs (same shape)
CREATE POLICY "business_docs_insert_own" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'business-docs' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "business_docs_select_own" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'business-docs' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "business_docs_select_admin" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'business-docs' AND is_admin()
  );

-- certificates: written server-side only (service role), readable by owner + admin
CREATE POLICY "certificates_select_own" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'certificates' AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "certificates_select_admin" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'certificates' AND is_admin()
  );

-- No client-facing INSERT policy on certificates: only the approval server
-- action (service role) writes generated certificates.
```

No bucket has anonymous (`anon`) access — the public verify flow never touches Storage directly, only the `credentials` table via a service-role server route.

---

## 9. Indexes (performance, not optional for V1)

```sql
CREATE INDEX idx_applications_user_id ON applications(user_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_credentials_user_id ON credentials(user_id);
CREATE INDEX idx_credentials_credential_number ON credentials(credential_number);
CREATE INDEX idx_credentials_status ON credentials(status);
CREATE INDEX idx_activity_log_application_id ON activity_log(application_id);
CREATE INDEX idx_applications_type ON applications(type);
CREATE INDEX idx_activity_log_user_id ON activity_log(user_id);
```

---

## 10. Design Notes / Deviations from architecture.md

- Added `expired_documentation` to the `applications.status` CHECK and `is_flagged` to `profiles` — both are named in `context.md`/`product-rules.md` but were missing from the original architecture draft.
- All "own row" update policies are restricted to pre-review states (`pending`, `more_info_required`) so a user can never edit an application after an admin has started reviewing it, and can never set their own `status`, `reviewed_by`, `admin_notes`, etc. (those columns are admin-only in practice, enforced by the admin-only UI — RLS only guards the row, not column-level writes, which Postgres RLS cannot do natively; this is enforced additionally at the server-action layer).
- `credentials` and `activity_log` have no client-facing INSERT policy at all — both are written exclusively by server actions running with the service role key, matching architecture.md's "Backend: Next.js API Routes (server actions)" model.
