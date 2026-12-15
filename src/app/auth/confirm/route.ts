// Landing page for the link in Supabase's confirmation email.
// Handles both link styles: ?token_hash=...&type=... (works on any device) and ?code=... (same browser).
// Either way Supabase has already confirmed the email by the time a ?code link arrives, so a failed
// code exchange (link opened on another device) still sends the user to log in.
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const code = url.searchParams.get("code");
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));

  const supabase = await createClient();
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    return to(error ? "/login?confirm=failed" : "/");
  }
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return to(error ? "/login?confirm=done" : "/");
  }
  return to("/login?confirm=failed");
}
