import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { assessmentConfig, authConfig, authCookieOptions } from "./config";
import { isId } from "./shared";

export const assessmentReturnCookie = "assessment_return";
export const assessmentEmailCookie = "assessment_email";
export const adminReturnCookie = "assessment_admin_return";
export const adminEmailCookie = "assessment_admin_email";

export async function authClient(admin = false) {
  const config = authConfig();
  if (!config) throw new Error("Supabase Auth is not configured");
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: authCookieOptions(admin),
    cookies: {
      getAll: () => store.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // The proxy refreshes sessions for Server Components.
        }
      },
    },
  });
}

async function verifiedAccount(admin: boolean) {
  const client = await authClient(admin);
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) return null;
  const avatarUrl: unknown = user.user_metadata?.avatar_url;
  const avatar = typeof avatarUrl === "string" ? URL.parse(avatarUrl) : null;
  return { id: user.id, email: user.email.toLowerCase(), avatarUrl: avatar?.protocol === "https:" ? avatar.href : undefined };
}

export const getAccount = cache(() => verifiedAccount(false));

export const getAdminAccount = cache(async () => {
  const account = await verifiedAccount(true);
  return account && account.email === assessmentConfig()?.admin ? account : null;
});

export async function requireAccount(next = "/assessments") {
  const account = await getAccount();
  if (!account) redirect("/assessments/sign-in?next=" + encodeURIComponent(next));
  return account;
}

export async function requireAdminHost() {
  const settings = assessmentConfig();
  if (!settings) notFound();
  const host = (await headers()).get("host");
  if (process.env.ASSESSMENT_ADMIN_URL && host !== new URL(settings.adminOrigin).host) {
    redirect(settings.adminOrigin + "/admin");
  }
  return settings;
}

export async function requireAdmin(next = "/admin") {
  await requireAdminHost();
  const account = await getAdminAccount();
  if (!account) redirect("/admin/sign-in?next=" + encodeURIComponent(next));
  return account;
}

export function adminReturnPath(value: unknown) {
  if (value === "/admin/questions") return value;
  const prefix = "/admin/results/";
  if (typeof value === "string" && value.startsWith(prefix) && isId(value.slice(prefix.length))) return value;
  return "/admin";
}

export function localReturnPath(value: unknown) {
  if (typeof value !== "string") return "/assessments";
  if (value === "/assessments" || value === "/assessments/questions") return value;
  const parts = value.split("/");
  const section = parts[2];
  if (parts.length === 4 && parts[1] === "assessments" &&
      (section === "invite" || section === "results") && isId(parts[3])) return value;
  return "/assessments";
}
