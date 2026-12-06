import { NextResponse } from "next/server";
import { authClient, localReturnPath } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";

export async function GET(request: Request) {
  const incoming = new URL(request.url);
  const config = assessmentConfig();
  if (!config) return new NextResponse("Assessments are not configured.", { status: 503 });
  const next = localReturnPath(incoming.searchParams.get("next"));
  const code = incoming.searchParams.get("code");
  if (code) {
    const client = await authClient();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, config.origin));
  }
  const url = new URL("/assessments/sign-in", config.origin);
  url.searchParams.set("next", next);
  url.searchParams.set("status", "expired-link");
  return NextResponse.redirect(url);
}
