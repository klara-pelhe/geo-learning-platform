import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAccount } from "@/lib/assessments/auth";
import { assessmentConfig } from "@/lib/assessments/config";
import { database, getAssessment, getInvite, mentorStatus } from "@/lib/assessments/data";
import { isId } from "@/lib/assessments/shared";

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  if (!assessmentConfig()) return null;
  const { id } = await params;
  if (!isId(id)) notFound();
  const account = await requireAccount("/assessments/results/" + id);
  const invite = await getInvite(id);
  if (!invite?.submitted_at || !invite.answers) notFound();
  if (!account.admin && (invite.mentor_email !== account.email || await mentorStatus(account.email) !== "approved")) notFound();
  const [assessment, candidate] = await Promise.all([
    getAssessment(invite.assessment_id),
    database().from("assessment_candidates").select("name").eq("user_id", invite.candidate_id).maybeSingle(),
  ]);
  if (candidate.error) throw new Error("Could not load the candidate profile");
  const answers = invite.answers;
  return (
    <div className="assessment-stack">
      <Link href={account.admin ? "/assessments/admin" : "/assessments"}>Return to dashboard</Link>
      <div className="assessment-heading">
        <div>
          <h1>{assessment.title}</h1>
          <p>{candidate.data?.name ?? "Candidate"} · {invite.candidate_email}</p>
        </div>
        {invite.score !== null ? <strong>{invite.score} / {assessment.questions.length} correct</strong> : null}
      </div>
      {assessment.questions.map((question, index) => (
        <section className="assessment-card assessment-stack" key={question.id}>
          <h2>{index + 1}. {question.prompt}</h2>
          {"options" in question ? (
            <>
              <p>Candidate answer · {question.options[Number(answers[question.id])] ?? "No answer"}</p>
              <p>Correct answer · {question.options[question.correct]}</p>
              <p>{question.explanation}</p>
            </>
          ) : (
            <>
              <p className="assessment-written">{answers[question.id]}</p>
              <details><summary>Suggested response</summary><p>{question.notes}</p></details>
            </>
          )}
        </section>
      ))}
    </div>
  );
}
