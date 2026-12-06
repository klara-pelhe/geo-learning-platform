"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminReturnCookie, adminReturnPath, authClient, requireAdminHost } from "@/lib/assessments/auth";

export async function signInWithGoogle(form: FormData) {
  const settings = await requireAdminHost();
  const next = adminReturnPath(form.get("next"));
  const client = await authClient(true);
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: settings.adminOrigin + "/admin/auth/callback",
      queryParams: { prompt: "select_account" },
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) redirect("/admin/sign-in?status=google-sign-in-failed&next=" + encodeURIComponent(next));
  const store = await cookies();
  store.set(adminReturnCookie, next, {
    path: "/admin",
    maxAge: 10 * 60,
    httpOnly: true,
    sameSite: "lax",
    secure: settings.adminOrigin.startsWith("https:"),
  });
  redirect(data.url);
}
