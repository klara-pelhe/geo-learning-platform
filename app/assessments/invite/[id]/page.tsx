import { AssessmentInput, QuestionDetails } from "@/components/quiz-input";
import { displayOrder, isCompound } from "@/lib/quiz-format";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { getInvite } from "@/lib/assessments/data";
import { hasExpired, isId, responseLimit } from "@/lib/assessments/shared";
import { acceptInvite, submitAssessment, switchCandidateEmail } from "../../actions";
import { StatusMessage } from "../../ui";

export default async function InvitationPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  if (!assessmentConfig()) return null;
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!isId(id)) notFound();
  const [account, invite] = await Promise.all([getAccount(), getInvite(id)]);
  const href = "/assessments/invite/" + id;
  const ownsInvite = Boolean(account && invite?.candidate_id === account.id);
  if (!invite || invite.revoked_at || (!invite.candidate_id && hasExpired(invite.expires_at)) ||
      (account && (invite.candidate_email !== account.email || (invite.candidate_id && !ownsInvite)))) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Invitation unavailable</h1>
        <p>Use the invited email address. If your link has expired, ask your mentor for a new one.</p>
        {account && invite && !invite.revoked_at && invite.candidate_email !== account.email ? (
          <form action={switchCandidateEmail.bind(null, id)}>
            <button className="assessment-button secondary">Use a different email</button>
          </form>
        ) : null}
      </section>
    );
  }
  if (!account) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Assessment invitation</h1>
        <p>Verify the email address that received this invitation.</p>
        <Link href={"/assessments/sign-in?next=" + encodeURIComponent(href)} className="assessment-button">Verify email</Link>
      </section>
    );
  }

  const assessment = invite.assessment_snapshot;
  if (invite.submitted_at) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>Assessment submitted</h1>
        <p>Your answers for {assessment.title} have been saved.</p>
        <Link href="/">Return to practice</Link>
      </section>
    );
  }
  if (!ownsInvite) {
    return (
      <section className="assessment-card assessment-stack assessment-narrow">
        <h1>{assessment.title}</h1>
        <p>{assessment.questions.length} questions · Verified email {account.email}</p>
        <StatusMessage status={query.status} />
        <form action={acceptInvite} className="assessment-stack">
          <input type="hidden" name="id" value={id} />
          <button className="assessment-button">Start assessment</button>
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
            <QuestionDetails item={{options: question.options, interaction: question.interaction, context: question.context}} />
            {isCompound(question.interaction) ? (
              <AssessmentInput name={"answer/" + question.id} seed={id + question.id}
                item={{ options: question.options, interaction: question.interaction }} />
            ) : displayOrder(question, id + question.id).map(choice => (
              <label className="assessment-option" key={choice}>
                <input type="radio" name={"answer/" + question.id} value={choice} required />
                <span>{question.options[choice]}</span>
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
