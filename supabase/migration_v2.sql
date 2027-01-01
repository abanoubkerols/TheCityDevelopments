-- ============================================================
-- Migration v2: Extra Project Details for Existing Supabase DB
-- Paste & run this in Supabase -> SQL Editor
-- ============================================================

ALTER TABLE projects
  ADD COLUMN IF NOT EXISTS location_details TEXT,
  ADD COLUMN IF NOT EXISTS delivery_date TEXT,
  ADD COLUMN IF NOT EXISTS starting_price TEXT,
  ADD COLUMN IF NOT EXISTS payment_plan TEXT,
  ADD COLUMN IF NOT EXISTS unit_types TEXT,
  ADD COLUMN IF NOT EXISTS total_floors TEXT;

GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;
