-- Documents the platform_settings table as actually created in Supabase —
-- this migration is historical/for-reference only, the table already
-- exists. Safe to re-run (IF NOT EXISTS / ON CONFLICT DO NOTHING).
--
-- Key/value store for admin-editable platform config, edited from the
-- "Payment Settings" and "Platform Configuration" cards on /admin/settings.
-- Uses the existing is_admin() / is_super_admin() helper functions already
-- defined for RLS in docs/database-schema.md.

CREATE TABLE IF NOT EXISTS platform_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by UUID REFERENCES profiles(id)
);

ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "platform_settings_select_super_admin" ON platform_settings
  FOR SELECT USING (is_super_admin());

CREATE POLICY "platform_settings_update_super_admin" ON platform_settings
  FOR UPDATE USING (is_super_admin());

INSERT INTO platform_settings (key, value, description) VALUES
  ('paypal_email', 'payments@certiva.space', 'PayPal address applicants send payment to'),
  ('platform_name', 'Certiva', 'Display name used across the platform'),
  ('support_email', 'support@certiva.space', 'Support contact email'),
  ('review_sla_hours', '48', 'Target hours to review a submitted application'),
  ('maintenance_mode', 'false', 'Disable new application submissions platform-wide')
ON CONFLICT (key) DO NOTHING;
