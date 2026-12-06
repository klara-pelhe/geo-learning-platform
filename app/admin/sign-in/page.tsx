import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminEmailCookie, adminReturnCookie, adminReturnPath, getAdminAccount, requireAdminHost } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { sendAdminCode, verifyAdminCode } from "../../assessments/actions";
import { EmailCodeForm } from "../../assessments/email-code-form";

export default async function AdminSignInPage({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  if (!assessmentConfig()) return null;
  await requireAdminHost();
  const [params, account, store] = await Promise.all([searchParams, getAdminAccount(), cookies()]);
  const next = adminReturnPath(params.next);
  if (account) redirect(next);
  const pendingEmail = store.get(adminReturnCookie)?.value === next ? store.get(adminEmailCookie)?.value : undefined;
  return (
    <EmailCodeForm mode="admin" next={next} status={params.status} pendingEmail={pendingEmail}
      send={sendAdminCode} verify={verifyAdminCode} />
  );
}
