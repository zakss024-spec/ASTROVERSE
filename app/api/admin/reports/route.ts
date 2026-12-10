import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
function authorized(request: NextRequest) {
  const secret = process.env.ASTROVERSE_ADMIN_SECRET;
  const value = request.cookies.get("astroverse_dev")?.value;
  if (!secret || !value) return false;
  const split = value.lastIndexOf(".");
  if (split < 1) return false;
  const token = value.slice(0,split); const supplied = Buffer.from(value.slice(split+1));
  const expected = Buffer.from(createHmac("sha256",secret).update(token).digest("hex"));
  const expiry = Number(token.split(":").at(-1));
  return supplied.length === expected.length && timingSafeEqual(supplied,expected) && token.startsWith("astroverse-dev:") && expiry > Math.floor(Date.now()/1000);
}

export async function GET(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
  const url = process.env.SUPABASE_URL; const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  const response = await fetch(`${url}/rest/v1/bug_reports?select=id,category,title,description,page,contact,status,created_at&order=created_at.desc&limit=100`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store"
  });
  if (!response.ok) return NextResponse.json({ error: "Laporan gagal dimuat." }, { status: 502 });
  return NextResponse.json({ reports: await response.json() });
}

export async function PATCH(request: NextRequest) {
  if (!authorized(request)) return NextResponse.json({ error: "Akses ditolak." }, { status: 401 });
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
