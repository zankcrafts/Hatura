-- ============================================================================
-- HATURA DATABASE & STORAGE SCHEMA (SUPABASE SQL EDITOR)
-- Salin seluruh isi file ini ke SQL Editor di Dashboard Supabase lalu klik RUN.
-- ============================================================================

-- 1. Tabel Undangan (`invitations`)
CREATE TABLE IF NOT EXISTS public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL DEFAULT 'pernikahan',
  theme TEXT NOT NULL DEFAULT 'minimalis',
  title TEXT NOT NULL,
  content JSONB NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_invitations_slug ON public.invitations (slug);
CREATE INDEX IF NOT EXISTS idx_invitations_created_at ON public.invitations (created_at DESC);

-- 2. Tabel Ucapan & Konfirmasi Kehadiran (`rsvps`)
CREATE TABLE IF NOT EXISTS public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_slug TEXT NOT NULL,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL DEFAULT 'hadir',
  pax INTEGER NOT NULL DEFAULT 1,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_slug ON public.rsvps (invitation_slug);
CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON public.rsvps (created_at DESC);

-- 3. Trigger otomatis update kolom `updated_at`
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_invitations_updated_at ON public.invitations;
CREATE TRIGGER trg_invitations_updated_at
BEFORE UPDATE ON public.invitations
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- 4. Row Level Security (RLS) & Grants MVP Policies
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.invitations TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rsvps TO anon, authenticated;

ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;

-- Kebijakan baca/tulis dasar MVP untuk `invitations`
DROP POLICY IF EXISTS "Public can read invitations" ON public.invitations;
CREATE POLICY "Public can read invitations"
  ON public.invitations FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public can insert invitations" ON public.invitations;
CREATE POLICY "Public can insert invitations"
  ON public.invitations FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update invitations" ON public.invitations;
CREATE POLICY "Public can update invitations"
  ON public.invitations FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete invitations" ON public.invitations;
CREATE POLICY "Public can delete invitations"
  ON public.invitations FOR DELETE
  USING (true);

-- Kebijakan baca/tulis dasar MVP untuk `rsvps`
DROP POLICY IF EXISTS "Public can read rsvps" ON public.rsvps;
CREATE POLICY "Public can read rsvps"
  ON public.rsvps FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Public can insert rsvps" ON public.rsvps;
CREATE POLICY "Public can insert rsvps"
  ON public.rsvps FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete rsvps" ON public.rsvps;
CREATE POLICY "Public can delete rsvps"
  ON public.rsvps FOR DELETE
  USING (true);

-- 5. Storage Bucket Publik (`invitation-media`) untuk Foto Undangan
INSERT INTO storage.buckets (id, name, public)
VALUES ('invitation-media', 'invitation-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read invitation-media" ON storage.objects;
CREATE POLICY "Public read invitation-media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'invitation-media');

DROP POLICY IF EXISTS "Public upload invitation-media" ON storage.objects;
CREATE POLICY "Public upload invitation-media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'invitation-media');

DROP POLICY IF EXISTS "Public update invitation-media" ON storage.objects;
CREATE POLICY "Public update invitation-media"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'invitation-media');

DROP POLICY IF EXISTS "Public delete invitation-media" ON storage.objects;
CREATE POLICY "Public delete invitation-media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'invitation-media');
