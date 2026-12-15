import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Keeps the Supabase sign-in session fresh and keeps the two sides of the app apart:
//   /dashboard  organisers only (signed out goes to /login, donors go home)
//   /           the start of the app: signed out goes to /login, organisers are sent to /dashboard
//   /login      signed in goes straight to their home (organiser: /dashboard, donor: /). To switch accounts, log out first.
// Server Components can't write cookies, so the refreshed session is written here, before the page renders.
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
  // getClaims checks the sign-in token locally (and refreshes it when needed): no extra round trip to Supabase.
  const { data: claimsData } = await supabase.auth.getClaims();
  const signedIn = Boolean(claimsData?.claims);
  const path = request.nextUrl.pathname;
  const userId = typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    // Keep any refreshed session cookies on the redirect.
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  // Admin pages: signed out goes to sign-in, anyone who is not an admin goes home.
  // (The database re-checks on every call, so this is only the front door.)
  if (path.startsWith("/admin")) {
    if (!signedIn) return redirectTo("/login");
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (isAdmin === true) {
      // Remember "this account is an admin" so donor pages can send it back here without a database call.
      response.cookies.set("bq_admin", userId ?? "", { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", secure: true });
      return response;
    }
    response.cookies.set("bq_admin", "", { path: "/", maxAge: 0 });
    return redirectTo("/");
  }

  // Admins stay in the admin area: any donor page sends a signed-in admin to /admin.
  if (signedIn && userId && request.cookies.get("bq_admin")?.value === userId) return redirectTo("/admin");

  const needsRole = path.startsWith("/dashboard") || path === "/" || path === "/login" || path === "/signup";
  if (needsRole && signedIn) {
    // RLS only returns the signed-in user's own membership rows.
    const { data: memberships } = await supabase.from("organisation_members").select("profile_id").limit(1);
    const isOrganiser = Boolean(memberships && memberships.length > 0);
    if (path === "/login" || path === "/signup") {
      // Already signed in: admins go to the admin page, organisers to their HQ, everyone else home.
      const { data: isAdmin } = await supabase.rpc("is_admin");
      return redirectTo(isAdmin === true ? "/admin" : isOrganiser ? "/dashboard" : "/");
    }
    if (path === "/" && isOrganiser) return redirectTo("/dashboard");
    if (path.startsWith("/dashboard") && !isOrganiser) return redirectTo("/");
  } else if (path === "/" || path.startsWith("/dashboard")) {
    // Signed out: the app starts at sign-in.
    return redirectTo("/login");
  }
  return response;
}

export const config = {
  matcher: ["/", "/login", "/signup", "/dashboard/:path*", "/admin/:path*", "/events/:path*", "/badges/:path*", "/profile/:path*", "/feedback/:path*", "/first-timer/:path*"],
};
