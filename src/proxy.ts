import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps the Supabase sign-in session fresh. Server Components can't write cookies,
// so the refreshed session is written here, before the page renders.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  const { data: userData } = await supabase.auth.getUser();

  // Organiser HQ is for organisation members only.
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    let allowed = false;
    if (userData.user) {
      // RLS only returns the signed-in user's own membership rows.
      const { data: memberships } = await supabase.from("organisation_members").select("profile_id").limit(1);
      allowed = Boolean(memberships && memberships.length > 0);
    }
    if (!allowed) {
      const redirect = NextResponse.redirect(new URL(userData.user ? "/" : "/login", request.url));
      // Keep any refreshed session cookies on the redirect.
      response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
      return redirect;
    }
  }
  return response;
}

export const config = {
  matcher: ["/login", "/dashboard/:path*"],
};
