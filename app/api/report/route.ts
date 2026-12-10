import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
const supabaseUrl = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const category = String(body.category ?? "Bug").slice(0, 40);
    const title = String(body.title ?? "").trim().slice(0, 120);
    const description = String(body.description ?? "").trim().slice(0, 3000);
    const page = String(body.page ?? "Tidak diketahui").slice(0, 180);
    const contact = String(body.contact ?? "").trim().slice(0, 120);
    if (title.length < 4 || description.length < 12) {
      return NextResponse.json({ error: "Judul minimal 4 karakter dan deskripsi minimal 12 karakter." }, { status: 400 });
    }
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: "Penyimpanan laporan belum dikonfigurasi. Admin perlu mengisi environment Supabase di Vercel." }, { status: 503 });
    }
    const response = await fetch(`${supabaseUrl}/rest/v1/bug_reports`, {
      method: "POST",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ category, title, description, page, contact: contact || null, status: "new" }),
      cache: "no-store"
    });
    if (!response.ok) return NextResponse.json({ error: "Laporan belum dapat disimpan. Coba lagi nanti." }, { status: 502 });
    return NextResponse.json({ ok: true, message: "Laporan berhasil dikirim. Terima kasih sudah membantu ASTROVERSE." }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Format laporan tidak valid." }, { status: 400 });
  }
}
