import { NextResponse, type NextRequest } from "next/server";
import { assessmentEmailCookie, assessmentReturnCookie, authClient, localReturnPath } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";

export async function GET(request: NextRequest) {
  const incoming = new URL(request.url);
  const config = assessmentConfig();
  if (!config) return new NextResponse("Assessments are not configured.", { status: 503 });
  const next = localReturnPath(request.cookies.get(assessmentReturnCookie)?.value);
  const code = incoming.searchParams.get("code");
  if (code) {
    const client = await authClient();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      const response = NextResponse.redirect(new URL(next, config.origin));
      response.cookies.set(assessmentReturnCookie, "", { path: "/assessments", maxAge: 0 });
      response.cookies.set(assessmentEmailCookie, "", { path: "/assessments", maxAge: 0 });
      return response;
    }
  }
  const url = new URL("/assessments/sign-in", config.origin);
  url.searchParams.set("next", next);
  url.searchParams.set("status", "expired-link");
  return NextResponse.redirect(url);
}
