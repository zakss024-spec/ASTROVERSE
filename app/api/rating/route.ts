import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function GET() {
  if (!url || !key) return NextResponse.json({ average: null, count: 0, configured: false });
  const response = await fetch(`${url}/rest/v1/site_ratings?select=stars`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` }, cache: "no-store"
  });
  if (!response.ok) return NextResponse.json({ error: "Rating belum dapat dimuat." }, { status: 502 });
  const rows = await response.json() as { stars: number }[];
  const count = rows.length;
  const average = count ? rows.reduce((sum, row) => sum + row.stars, 0) / count : 0;
  return NextResponse.json({ average: Number(average.toFixed(2)), count, configured: true });
}

export async function POST(request: NextRequest) {
  if (!url || !key) return NextResponse.json({ error: "Sistem rating belum dikonfigurasi." }, { status: 503 });
  try {
    const body = await request.json();
    const stars = Number(body.stars);
    const comment = String(body.comment ?? "").trim().slice(0, 500);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return NextResponse.json({ error: "Pilih rating 1 sampai 5 bintang." }, { status: 400 });
    const response = await fetch(`${url}/rest/v1/site_ratings`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ stars, comment: comment || null }), cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "Rating belum dapat disimpan." }, { status: 502 });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Permintaan rating tidak valid." }, { status: 400 });
  }
}
