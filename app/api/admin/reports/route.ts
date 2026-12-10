import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

async function authorized() {
  const allowedEmail = process.env.ASTROVERSE_DEVELOPER_EMAIL?.trim().toLowerCase();
  if (!allowedEmail) return false;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error } = await supabase.auth.getUser();
    return !error && Boolean(
      user &&
      user.email?.toLowerCase() === allowedEmail &&
      user.email_confirmed_at &&
      user.app_metadata?.provider === "google"
    );
  } catch { return false; }
}

export async function GET(_request: NextRequest) {
  if (!(await authorized())) return NextResponse.json({ error: "Akses ditolak. Login dengan akun Google Developer." }, { status: 401 });
  const url = process.env.SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  const response = await fetch(`${url}/rest/v1/bug_reports?select=id,category,title,description,page,contact,status,created_at&order=created_at.desc&limit=100`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store"
  });
  if (!response.ok) return NextResponse.json({ error: "Laporan gagal dimuat." }, { status: 502 });
  return NextResponse.json({ reports: await response.json() });
}

export async function PATCH(request: NextRequest) {
  if (!(await authorized())) return NextResponse.json({ error: "Akses ditolak. Login dengan akun Google Developer." }, { status: 401 });
  const url = process.env.SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  try {
    const body = await request.json();
    const id = Number(body.id); const status = String(body.status);
    if (!Number.isInteger(id) || !["new","reviewing","resolved"].includes(status)) return NextResponse.json({ error: "Data status tidak valid." }, { status: 400 });
    const response = await fetch(`${url}/rest/v1/bug_reports?id=eq.${id}`, {
      method: "PATCH", headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ status }), cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "Status laporan gagal diperbarui." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
