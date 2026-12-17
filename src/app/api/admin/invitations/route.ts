import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export async function GET() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    const rawUrl = (
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env["NEXT_PUBLIC_SUPABASE_URL"] ||
      ""
    ).trim();
    const rawKey = (
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env["NEXT_PUBLIC_SUPABASE_ANON_KEY"] ||
      ""
    ).trim();
    return NextResponse.json({
      configured: false,
      diagnostics: {
        hasUrl: Boolean(rawUrl),
        hasAnonKey: Boolean(rawKey),
        urlIsPlaceholder: rawUrl.includes("your-project-id"),
        keyIsPlaceholder: rawKey.includes("your-supabase-anon-key"),
      },
      invitations: [],
    });
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return NextResponse.json({ configured: false, invitations: [] });
  }

  const { data, error } = await sb
    .from("invitations")
    .select("id, slug, category, theme, title, is_published, created_at, updated_at")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal mengambil data undangan." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    configured: true,
    invitations: data || [],
  });
}

export async function PATCH(req: NextRequest) {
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

  let body: { id?: string; is_published?: boolean } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!body.id || typeof body.is_published !== "boolean") {
    return NextResponse.json(
      { error: "Parameter id dan is_published wajib diisi." },
      { status: 400 }
    );
  }

  const { data, error } = await sb
    .from("invitations")
    .update({
      is_published: body.is_published,
      updated_at: new Date().toISOString(),
    })
    .eq("id", body.id)
    .select("id, slug, category, theme, title, is_published, created_at, updated_at")
    .single();

  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal memperbarui status undangan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ invitation: data });
}

export async function DELETE(req: NextRequest) {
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

  let body: { id?: string; slug?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json(
      { error: "Parameter id wajib diisi." },
      { status: 400 }
    );
  }

  const { error } = await sb.from("invitations").delete().eq("id", body.id);
  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal menghapus undangan." },
      { status: 500 }
    );
  }

  if (body.slug) {
    await sb.from("rsvps").delete().eq("invitation_slug", body.slug);
  }

  return NextResponse.json({ ok: true });
}
