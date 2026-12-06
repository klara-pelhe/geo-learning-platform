import { redirect } from "next/navigation";
import { getAccount, localReturnPath } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { sendSignIn } from "../actions";
import { StatusMessage } from "../ui";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  if (!assessmentConfig()) return null;
  const [params, account] = await Promise.all([searchParams, getAccount()]);
  const next = localReturnPath(params.next);
  if (account) redirect(next);
  return (
    <section className="assessment-card assessment-stack assessment-narrow">
      <h1>Sign in</h1>
      <p>{next.startsWith("/assessments/invite/") ? "Use the email address that received the invitation." : "We’ll email you a link to sign in or create your account."}</p>
      <StatusMessage status={params.status} />
      <form action={sendSignIn} className="assessment-stack">
        <input type="hidden" name="next" value={next} />
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        <button className="assessment-button">Email me a sign-in link</button>
      </form>
    </section>
  );
}
