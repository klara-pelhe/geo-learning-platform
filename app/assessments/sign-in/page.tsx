import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { assessmentEmailCookie, getAccount, localReturnPath } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { sendSignIn, verifySignInCode } from "../actions";
import { StatusMessage } from "../ui";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  if (!assessmentConfig()) return null;
  const [params, account, store] = await Promise.all([searchParams, getAccount(), cookies()]);
  const next = localReturnPath(params.next);
  if (account) redirect(next);
  const pendingEmail = store.get(assessmentEmailCookie)?.value;
  const showCode = Boolean(pendingEmail && (params.status === "check-email" || params.status === "invalid-code"));
  return (
    <section className="assessment-card assessment-stack assessment-narrow">
      <h1>Sign in</h1>
      <p>{next.startsWith("/assessments/invite/") ? "Use the email address that received the invitation." : "We’ll email you a one-time code to sign in or create your account."}</p>
      <StatusMessage status={params.status} />
      {showCode ? (
        <form action={verifySignInCode} className="assessment-stack">
          <label>Sign-in code
            <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
          </label>
          <button className="assessment-button">Verify code</button>
        </form>
      ) : null}
      <form action={sendSignIn} className="assessment-stack">
        <input type="hidden" name="next" value={next} />
        <label>Email address<input name="email" type="email" autoComplete="email" defaultValue={pendingEmail} maxLength={254} required /></label>
        <button className={showCode ? "assessment-button secondary" : "assessment-button"}>
          {showCode ? "Send a new code" : "Email me a sign-in code"}
        </button>
      </form>
    </section>
  );
}
