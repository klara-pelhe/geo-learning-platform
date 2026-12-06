import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { assessmentConfig, authConfig, authCookieOptions } from "@/lib/assessments/config";

export async function proxy(request: NextRequest) {
  const config = authConfig();
  const pathname = request.nextUrl.pathname;
  const admin = pathname === "/admin" || pathname.startsWith("/admin/");
  const adminOrigin = admin && process.env.ASSESSMENT_ADMIN_URL ? assessmentConfig()?.adminOrigin : undefined;
  if (adminOrigin && request.headers.get("host") !== new URL(adminOrigin).host) {
    return NextResponse.redirect(adminOrigin + pathname + request.nextUrl.search);
  }
  let response = NextResponse.next({ request });
  if (config && pathname !== "/admin/auth/callback" && !pathname.startsWith("/assessments/auth/")) {
    const client = createServerClient(config.url, config.key, {
      cookieOptions: authCookieOptions(admin),
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values) {
          values.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    await client.auth.getUser();
  }
  if (pathname !== "/") response.headers.set("Referrer-Policy", "no-referrer");
  if (config || pathname !== "/") response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/", "/admin/:path*", "/assessments/:path*"] };
