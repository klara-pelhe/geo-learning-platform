import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { assessmentConfig, authConfig } from "./config";
import { isId } from "./shared";

export const assessmentReturnCookie = "assessment_return";
export const assessmentEmailCookie = "assessment_email";

export async function authClient() {
  const config = authConfig();
  if (!config) throw new Error("Supabase Auth is not configured");
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    cookieOptions: { httpOnly: true },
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

export const getAccount = cache(async () => {
  const client = await authClient();
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) return null;
  const email = user.email.toLowerCase();
  const avatarUrl: unknown = user.user_metadata.avatar_url;
  const avatar = typeof avatarUrl === "string" ? URL.parse(avatarUrl) : null;
  return {
    id: user.id,
    email,
    admin: email === assessmentConfig()?.admin,
    avatarUrl: avatar?.protocol === "https:" ? avatar.href : undefined,
  };
});

export async function requireAccount(next = "/assessments") {
  const account = await getAccount();
  if (!account) redirect("/assessments/sign-in?next=" + encodeURIComponent(next));
  return account;
}

export function localReturnPath(value: unknown) {
  if (typeof value !== "string") return "/assessments";
  if (value === "/assessments" || value === "/assessments/admin" ||
      value === "/assessments/admin/questions" || value === "/assessments/questions") return value;
  const parts = value.split("/");
  const section = parts[2];
  if (parts.length === 4 && parts[1] === "assessments" &&
      (section === "invite" || section === "results") && isId(parts[3])) return value;
  return "/assessments";
}
