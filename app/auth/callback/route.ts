import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = request.nextUrl.searchParams.get("next");
  const cookieStore = await cookies();
  const safeNext = typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : "/";
  const destination = new URL(safeNext, request.url);
  const isDeveloper = destination.searchParams.get("developer") === "1";
  const errorUrl = (code: string) => new URL(isDeveloper ? `/?developer=1&auth_error=${code}` : `/?auth_error=${code}`, request.url);
  if (!request.nextUrl.origin || !code) return NextResponse.redirect(errorUrl("missing_code"));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.redirect(errorUrl("not_configured"));
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (items: { name: string; value: string; options: any }[]) => items.forEach(({ name, value, options }) => cookieStore.set(name, value, options)),
    },
  });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(errorUrl("oauth_failed"));
  const { data: { user } } = await supabase.auth.getUser();
  const provider = user?.app_metadata?.provider;
  const verified = Boolean(user?.email_confirmed_at);
  if (!user || provider !== "google" || !verified) {
    await supabase.auth.signOut();
    return NextResponse.redirect(errorUrl("not_allowed"));
  }
  if (isDeveloper) {
    const allowedEmail = process.env.ASTROVERSE_DEVELOPER_EMAIL?.trim().toLowerCase();
    if (!allowedEmail || user.email?.toLowerCase() !== allowedEmail) {
      await supabase.auth.signOut();
      return NextResponse.redirect(errorUrl("not_allowed"));
    }
  }
  return NextResponse.redirect(destination);
}
