import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ configured: false, rsvps: [] });
  }

  const sb = getSupabaseClient();
  if (!sb) {
    return NextResponse.json({ configured: false, rsvps: [] });
  }

  const slug = req.nextUrl.searchParams.get("slug")?.trim() || "";
  let query = sb
    .from("rsvps")
    .select("id, invitation_slug, guest_name, attendance, pax, message, created_at")
    .order("created_at", { ascending: false })
    .limit(200);

  if (slug) {
    query = query.eq("invitation_slug", slug);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal mengambil daftar ucapan tamu." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    configured: true,
    rsvps: data || [],
  });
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

  let body: { id?: string } = {};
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

  const { error } = await sb.from("rsvps").delete().eq("id", body.id);
  if (error) {
    return NextResponse.json(
      { error: error.message || "Gagal menghapus ucapan." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
