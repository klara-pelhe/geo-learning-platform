import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { authConfig } from "@/lib/assessments/config";

export async function proxy(request: NextRequest) {
  const config = authConfig();
  const pathname = request.nextUrl.pathname;
  let response = NextResponse.next({ request });
  if (config && !pathname.startsWith("/assessments/auth/")) {
    const client = createServerClient(config.url, config.key, {
      cookieOptions: { httpOnly: true },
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

export const config = { matcher: ["/", "/assessments/:path*"] };
