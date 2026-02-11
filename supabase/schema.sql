-- ============================================
-- 2D Uniform Editor — Supabase Schema (Idempotent)
-- Version: 1.1
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PATTERNS: Base uniform templates
-- ============================================
CREATE TABLE IF NOT EXISTS patterns (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  sport TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by TEXT NOT NULL DEFAULT 'dev-user-001',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patterns_sport ON patterns(sport);
CREATE INDEX IF NOT EXISTS idx_patterns_active ON patterns(is_active);

-- ============================================
-- PATTERN_VIEWS: Each face of a pattern
-- ============================================
CREATE TABLE IF NOT EXISTS pattern_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pattern_id UUID NOT NULL REFERENCES patterns(id) ON DELETE CASCADE,
  view_type TEXT NOT NULL CHECK (view_type IN ('front', 'back', 'left_sleeve', 'right_sleeve')),
  display_name TEXT NOT NULL,
  width INTEGER NOT NULL DEFAULT 600,
  height INTEGER NOT NULL DEFAULT 700,
  background_svg TEXT,
  panels JSONB NOT NULL DEFAULT '{}',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (pattern_id, view_type)
);

CREATE INDEX IF NOT EXISTS idx_pattern_views_pattern ON pattern_views(pattern_id);

-- ============================================
-- ZONES: Editable areas within a view
-- ============================================
CREATE TABLE IF NOT EXISTS zones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pattern_view_id UUID NOT NULL REFERENCES pattern_views(id) ON DELETE CASCADE,
  zone_key TEXT NOT NULL,
  display_name TEXT NOT NULL,
  x INTEGER NOT NULL,
  y INTEGER NOT NULL,
  width INTEGER NOT NULL,
  height INTEGER NOT NULL,
  allowed_types TEXT[] NOT NULL DEFAULT '{}',
  min_scale NUMERIC(4,2) NOT NULL DEFAULT 0.5,
  max_scale NUMERIC(4,2) NOT NULL DEFAULT 2.0,
  allow_rotation BOOLEAN NOT NULL DEFAULT true,
  max_elements INTEGER NOT NULL DEFAULT 3,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (pattern_view_id, zone_key)
);

CREATE INDEX IF NOT EXISTS idx_zones_view ON zones(pattern_view_id);

-- ============================================
-- ASSETS: Uploaded images, logos, icons
-- ============================================
CREATE TABLE IF NOT EXISTS assets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  asset_type TEXT NOT NULL CHECK (asset_type IN ('logo', 'pattern_bg', 'icon')),
  mime_type TEXT,
  width INTEGER,
  height INTEGER,
  created_by TEXT NOT NULL DEFAULT 'dev-user-001',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assets_type ON assets(asset_type);

-- ============================================
-- DESIGNS: Saved uniform designs
-- ============================================
CREATE TABLE IF NOT EXISTS designs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  pattern_id UUID NOT NULL REFERENCES patterns(id),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'completed', 'archived')),
  design_json JSONB NOT NULL DEFAULT '{}',
  thumbnail_url TEXT,
  created_by TEXT NOT NULL DEFAULT 'dev-user-001',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_designs_pattern ON designs(pattern_id);
CREATE INDEX IF NOT EXISTS idx_designs_status ON designs(status);
CREATE INDEX IF NOT EXISTS idx_designs_created_by ON designs(created_by);

-- ============================================
-- DESIGN_VERSIONS: Version history
-- ============================================
CREATE TABLE IF NOT EXISTS design_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  design_id UUID NOT NULL REFERENCES designs(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  design_json JSONB NOT NULL,
  change_summary TEXT,
  created_by TEXT NOT NULL DEFAULT 'dev-user-001',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE (design_id, version_number)
);

CREATE INDEX IF NOT EXISTS idx_design_versions_design ON design_versions(design_id);

-- ============================================
-- Updated_at trigger function
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop triggers if they exist before creating
DROP TRIGGER IF EXISTS trg_patterns_updated_at ON patterns;
CREATE TRIGGER trg_patterns_updated_at
  BEFORE UPDATE ON patterns
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trg_designs_updated_at ON designs;
CREATE TRIGGER trg_designs_updated_at
  BEFORE UPDATE ON designs
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- STORAGE: Policies for 'editor-assets' bucket
-- ============================================

-- Note: Policies will fail if they already exist, so we use a DO block
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Read Access'
    ) THEN
        CREATE POLICY "Public Read Access" ON storage.objects FOR SELECT USING ( bucket_id = 'editor-assets' );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Insert Access'
    ) THEN
        CREATE POLICY "Public Insert Access" ON storage.objects FOR INSERT WITH CHECK ( bucket_id = 'editor-assets' );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Update Access'
    ) THEN
        CREATE POLICY "Public Update Access" ON storage.objects FOR UPDATE USING ( bucket_id = 'editor-assets' );
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Delete Access'
    ) THEN
        CREATE POLICY "Public Delete Access" ON storage.objects FOR DELETE USING ( bucket_id = 'editor-assets' );
    END IF;
END $$;
