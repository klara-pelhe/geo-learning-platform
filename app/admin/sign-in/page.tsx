import { redirect } from "next/navigation";
import { adminReturnPath, getAdminAccount, requireAdminHost } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { StatusMessage } from "../../assessments/ui";
import { signInWithGoogle } from "../actions";

export default async function AdminSignInPage({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  if (!assessmentConfig()) return null;
  await requireAdminHost();
  const [params, account] = await Promise.all([searchParams, getAdminAccount()]);
  const next = adminReturnPath(params.next);
  if (account) redirect(next);
  return (
    <section className="assessment-card assessment-stack assessment-narrow">
      <h1>Super admin sign-in</h1>
      <p>Use the Google account registered for the platform owner.</p>
      <StatusMessage status={params.status} />
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next} />
        <button className="assessment-button">Sign in with Google</button>
      </form>
    </section>
  );
}
