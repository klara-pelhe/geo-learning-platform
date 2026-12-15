import { answerText } from "@/lib/quiz-format";
import { QuestionDetails } from "@/components/quiz-input";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Invitation } from "@/lib/assessments/data";

export function AssessmentResult({ invite, back }: { invite: Invitation | null; back: string }) {
  if (!invite?.submitted_at || !invite.answers) notFound();
  const assessment = invite.assessment_snapshot;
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
              <QuestionDetails item={question} />
              <p>Candidate answer · {answerText(question, Number(answers[question.id]))}</p>
              <p>Correct answer · {answerText(question, question.correct)}</p>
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
