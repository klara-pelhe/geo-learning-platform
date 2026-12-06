import Link from "next/link";
import { notFound } from "next/navigation";
import { getAssessment, type Invitation } from "@/lib/assessments/data";

export async function AssessmentResult({ invite, back }: { invite: Invitation | null; back: string }) {
  if (!invite?.submitted_at || !invite.answers) notFound();
  const assessment = await getAssessment(invite.assessment_id);
  const answers = invite.answers;
  return (
    <div className="assessment-stack">
      <Link href={back}>Return to dashboard</Link>
      <div className="assessment-heading">
        <div>
          <h1>{assessment.title}</h1>
          <p>{invite.candidate_name ? invite.candidate_name + " · " : ""}{invite.candidate_email}</p>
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
