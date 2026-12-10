import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const cookieStore = await cookies();
  const destination = new URL(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/?developer=1", request.url);
  destination.searchParams.set("developer", "1");
  if (!code) return NextResponse.redirect(new URL("/?developer=1&auth_error=missing_code", request.url));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(new URL("/?developer=1&auth_error=not_configured", request.url));
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items: { name: string; value: string; options: any }[]) => items.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL("/?developer=1&auth_error=oauth_failed", request.url));
  const { data: { user } } = await supabase.auth.getUser();
  const allowedEmail = process.env.ASTROVERSE_DEVELOPER_EMAIL?.trim().toLowerCase();
  const provider = user?.app_metadata?.provider;
  const verified = Boolean(user?.email_confirmed_at);
  if (!user || !allowedEmail || user.email?.toLowerCase() !== allowedEmail || provider !== "google" || !verified) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/?developer=1&auth_error=not_allowed", request.url));
  }
  return NextResponse.redirect(destination);
}
