import Link from "next/link";
import { notFound } from "next/navigation";
import { getAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getAssessment, getInvite } from "@/lib/assessments/data";
import { hasExpired, isId, responseLimit } from "@/lib/assessments/shared";
import { acceptInvite, signOut, submitAssessment } from "../../actions";
import { StatusMessage } from "../../ui";

export default async function InvitationPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  if (!assessmentConfig()) return null;
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!isId(id)) notFound();
  const account = await getAccount();
  const href = "/assessments/invite/" + id;
  if (!account) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Assessment invitation</h1>
        <p>Sign in with the email address that received the link.</p>
        <Link href={"/assessments/sign-in?next=" + encodeURIComponent(href)} className="assessment-button">Continue with email</Link>
      </section>
    );
  }

  const invite = await getInvite(id);
  const ownsInvite = invite?.candidate_id === account.id;
  if (!invite || invite.revoked_at || (!ownsInvite &&
      (invite.candidate_id || invite.candidate_email !== account.email || hasExpired(invite.expires_at)))) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Invitation unavailable</h1>
        <p>Check that you’re signed in with the invited email. If your link has expired, ask your mentor for a new one.</p>
        <form action={signOut}><button className="assessment-button secondary">Sign out</button></form>
      </section>
    );
  }

  const assessment = await getAssessment(invite.assessment_id);
  if (invite.submitted_at) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Assessment submitted</h1>
        <p>Your answers for {assessment.title} have been saved.</p>
        <Link href="/assessments">Your assessments</Link>
      </section>
    );
  }
  if (!ownsInvite) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>{assessment.title}</h1>
        <p>Create your candidate profile to accept the invitation.</p>
        <StatusMessage status={query.status} />
        <form action={acceptInvite} className="assessment-stack">
          <input type="hidden" name="id" value={id} />
          <label>Full name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <button className="assessment-button">Accept and start</button>
        </form>
      </section>
    );
  }
  return (
    <div className="assessment-stack">
      <div className="assessment-heading">
        <div><h1>{assessment.title}</h1><p>{assessment.kind === "quiz" ? "Quiz" : "Interview simulation"} · {assessment.questions.length} questions</p></div>
      </div>
      <StatusMessage status={query.status} />
      <form action={submitAssessment} className="assessment-stack">
        <input type="hidden" name="id" value={id} />
        {assessment.questions.map((question, index) => "options" in question ? (
          <fieldset className="assessment-card assessment-question" key={question.id}>
            <legend>{index + 1}. {question.prompt}</legend>
            {question.options.map((option, choice) => (
              <label className="assessment-option" key={choice}>
                <input type="radio" name={"answer/" + question.id} value={choice} required />
                <span>{option}</span>
              </label>
            ))}
          </fieldset>
        ) : (
          <label key={question.id} className="assessment-card">
            {index + 1}. {question.prompt}
            <textarea name={"answer/" + question.id} rows={6} maxLength={responseLimit} required />
          </label>
        ))}
        <button className="assessment-button">Submit assessment</button>
      </form>
    </div>
  );
}
