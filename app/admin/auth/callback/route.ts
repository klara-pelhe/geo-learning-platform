import { NextResponse, type NextRequest } from "next/server";
import { adminReturnCookie, adminReturnPath, authClient, readGoogleAdmin, requireAdminHost } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";

export async function GET(request: NextRequest) {
  if (!assessmentConfig()) return new NextResponse("Assessments are not configured.", { status: 503 });
  const { adminOrigin } = await requireAdminHost();
  const pending = request.cookies.get(adminReturnCookie)?.value;
  const next = adminReturnPath(pending);
  const code = request.nextUrl.searchParams.get("code");
  const signIn = new URL("/admin/sign-in", adminOrigin);
  signIn.searchParams.set("next", next);
  signIn.searchParams.set("status", "google-sign-in-failed");

  let destination = signIn;
  if (code && pending) {
    const client = await authClient(true);
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) {
      if (await readGoogleAdmin(client)) {
        destination = new URL(next, adminOrigin);
      } else {
        await client.auth.signOut({ scope: "local" });
        signIn.searchParams.set("status", "admin-access-denied");
      }
    }
  }

  const response = NextResponse.redirect(destination);
  response.cookies.set(adminReturnCookie, "", { path: "/admin", maxAge: 0 });
  return response;
}
