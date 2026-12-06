import "server-only";

export function authConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function assessmentConfig() {
  const auth = authConfig();
  const secret = process.env.SUPABASE_SECRET_KEY;
  const admin = process.env.ASSESSMENT_ADMIN_EMAIL?.trim().toLowerCase();
  const origin = process.env.ASSESSMENT_APP_URL;
  return auth && secret && admin && origin
    ? { ...auth, secret, admin, origin: new URL(origin).origin,
        adminOrigin: new URL(process.env.ASSESSMENT_ADMIN_URL || origin).origin }
    : null;
}

export function authCookieOptions(admin: boolean) {
  return admin
    ? { name: "sb-happy-chameleon-admin-google-auth", path: "/admin", httpOnly: true }
    : { httpOnly: true };
}
