import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
function signature(value: string, secret: string) { return createHmac("sha256", secret).update(value).digest("hex"); }

export async function POST(request: NextRequest) {
  const password = process.env.ASTROVERSE_ADMIN_PASSWORD;
  const secret = process.env.ASTROVERSE_ADMIN_SECRET;
  if (!password || !secret) return NextResponse.json({ error: "Akses Developer belum dikonfigurasi di Vercel." }, { status: 503 });
  try {
    const body = await request.json();
    const candidate = String(body.password ?? "");
    const a = Buffer.from(candidate); const b = Buffer.from(password);
    if (a.length !== b.length || !timingSafeEqual(a,b)) return NextResponse.json({ error: "Password tidak cocok." }, { status: 401 });
    const token = `astroverse-dev:${Math.floor(Date.now()/1000) + 60*60*8}`;
    const value = `${token}.${signature(token,secret)}`;
    const response = NextResponse.json({ ok: true });
    response.cookies.set("astroverse_dev", value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60*60*8 });
    return response;
  } catch { return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 }); }
}
