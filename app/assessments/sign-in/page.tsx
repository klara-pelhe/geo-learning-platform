import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assessmentEmailCookie, assessmentReturnCookie, getAccount, localReturnPath } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { sendSignIn, verifySignInCode } from "../actions";
import { EmailCodeForm } from "../email-code-form";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  if (!assessmentConfig()) return null;
  const [params, account, store] = await Promise.all([searchParams, getAccount(), cookies()]);
  const next = localReturnPath(params.next);
  if (account) redirect(next);
  const pendingEmail = store.get(assessmentReturnCookie)?.value === next ? store.get(assessmentEmailCookie)?.value : undefined;
  return (
    <EmailCodeForm mode={next.startsWith("/assessments/invite/") ? "candidate" : "mentor"}
      next={next} status={params.status} pendingEmail={pendingEmail} send={sendSignIn} verify={verifySignInCode} />
  );
}
