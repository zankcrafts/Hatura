-- ============================================================================
-- HATURA — UPDATE ADMIN & PENGATURAN PEMBAYARAN DINAMIS (site_settings)
-- ============================================================================
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query -> Run.
-- Aman dijalankan berulang kali (idempotent).

CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1,
  price_amount integer NOT NULL DEFAULT 50000,
  static_qris text NOT NULL DEFAULT '',
  admin_whatsapp text NOT NULL DEFAULT '',
  bank_accounts jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Pastikan hanya ada 1 baris konfigurasi (id = 1)
INSERT INTO public.site_settings (
  id,
  price_amount,
  static_qris,
  admin_whatsapp,
  bank_accounts
)
VALUES (
  1,
  50000,
  '',
  '62882006744363',
  '[
    {
      "id": "pay-bca",
      "bank_name": "Bank BCA",
      "account_number": "7140982311",
      "account_holder": "Admin Hatura Digital"
    },
    {
      "id": "pay-dana",
      "bank_name": "DANA",
      "account_number": "0882006744363",
      "account_holder": "Hatura Digital"
    }
  ]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Aktifkan RLS & berikan izin baca publik (untuk PaymentModal & katalog)
-- serta izin update/insert untuk panel admin (tanpa butuh env tambahan).
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.site_settings TO anon, authenticated;

DROP POLICY IF EXISTS "Public read site_settings" ON public.site_settings;
CREATE POLICY "Public read site_settings"
  ON public.site_settings FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admin upsert site_settings" ON public.site_settings;
CREATE POLICY "Admin upsert site_settings"
  ON public.site_settings FOR INSERT
  WITH CHECK (id = 1);

DROP POLICY IF EXISTS "Admin update site_settings" ON public.site_settings;
CREATE POLICY "Admin update site_settings"
  ON public.site_settings FOR UPDATE
  USING (id = 1)
  WITH CHECK (id = 1);
