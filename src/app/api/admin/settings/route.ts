import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  DEFAULT_SITE_SETTINGS,
  SitePaymentSettings,
  normalizeSiteSettings,
} from "@/lib/siteSettings";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      configured: false,
      tableReady: false,
      settings: DEFAULT_SITE_SETTINGS,
    });
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return NextResponse.json({
      configured: false,
      tableReady: false,
      settings: DEFAULT_SITE_SETTINGS,
    });
  }

  const { data, error } = await sb
    .from("site_settings")
    .select("id, price_amount, static_qris, admin_whatsapp, bank_accounts, updated_at")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    return NextResponse.json({
      configured: true,
      tableReady: false,
      error: error.message,
      settings: DEFAULT_SITE_SETTINGS,
    });
  }

  return NextResponse.json({
    configured: true,
    tableReady: true,
    settings: data
      ? normalizeSiteSettings(data as Partial<SitePaymentSettings>)
      : DEFAULT_SITE_SETTINGS,
  });
}

export async function PUT(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return NextResponse.json(
      { error: "Supabase belum dikonfigurasi." },
      { status: 400 }
    );
  }

  let body: Partial<SitePaymentSettings> = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const normalized = normalizeSiteSettings(body);
  const payload = {
    id: 1,
    price_amount: normalized.price_amount,
    static_qris: normalized.static_qris,
    admin_whatsapp: normalized.admin_whatsapp,
    bank_accounts: normalized.bank_accounts,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await sb
    .from("site_settings")
    .upsert(payload, { onConflict: "id" })
    .select("id, price_amount, static_qris, admin_whatsapp, bank_accounts, updated_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal menyimpan pengaturan pembayaran." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    settings: normalizeSiteSettings(data as Partial<SitePaymentSettings>),
  });
}
