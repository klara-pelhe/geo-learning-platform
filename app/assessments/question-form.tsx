import { isCompound } from "@/lib/quiz-format";
import { QuestionDetails } from "@/components/quiz-input";
import { interviews } from "@/lib/interviews";
import { levels, topics } from "@/lib/quiz-schema";
import type { QuestionDraft } from "@/lib/assessments/question-bank";
import type { AssessmentKind } from "@/lib/assessments/shared";

export function QuestionForm({ action, entry, kind, prompt, submit }: {
  action: (form: FormData) => Promise<void>;
  entry?: QuestionDraft;
  kind: AssessmentKind;
  prompt?: string;
  submit: string;
}) {
  const quiz = entry?.kind === "quiz" ? entry : undefined;
  const compound = isCompound(quiz?.interaction);
  const letters = "ABCDE".slice(0, quiz?.options.length ?? 4).split("");
  const interview = entry?.kind === "interview" ? entry : undefined;
  return (
    <form action={action} className="assessment-stack">
      <input name="kind" type="hidden" value={kind} />
      <div className="assessment-grid">
        {kind === "quiz" ? (
          <>
            <div className="assessment-field">
              <label htmlFor="question-level">Difficulty</label>
              <select name="level" id="question-level" defaultValue={quiz?.level || "beginner"}>
                {levels.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
              </select>
            </div>
            <div className="assessment-field">
              <label htmlFor="question-topic">Topic</label>
              <select name="topic" id="question-topic" defaultValue={quiz?.topic}>
                {topics.map((topic) => <option key={topic}>{topic}</option>)}
              </select>
            </div>
          </>
        ) : (
          <>
            <div className="assessment-field">
              <label htmlFor="question-role">Interview role</label>
              <select name="roleId" id="question-role" defaultValue={interview?.roleId}>
                {interviews.map(({ id, role }) => <option key={id} value={id}>{role}</option>)}
              </select>
            </div>
            <label>Topic<input name="topic" defaultValue={interview?.topic} maxLength={150} required /></label>
          </>
        )}
      </div>
      <div className="assessment-field">
        <label htmlFor="question-prompt">Question</label>
        <textarea name="prompt" id="question-prompt" defaultValue={entry?.prompt ?? prompt} maxLength={2000} rows={3} required />
      </div>
      <div className="assessment-field">
        <label htmlFor="question-hint">Hint for practice (optional)</label>
        <textarea name="hint" id="question-hint" defaultValue={entry?.hint} maxLength={2000} rows={2} />
      </div>
      {kind === "quiz" ? (
        <>
          {quiz?.context && <label className="assessment-field">Context
            <textarea name="context" defaultValue={quiz.context} maxLength={2000} />
          </label>}
          {quiz?.interaction?.type === "data" && <QuestionDetails item={{options: quiz.options, interaction: quiz.interaction}} />}
          {quiz?.interaction?.type === "match" && <p>Terms in order · {quiz.interaction.labels.join(" / ")}</p>}
          <div className="assessment-grid">
            {letters.map((letter, index) => (
              <div key={letter} className="assessment-field">
                <label htmlFor={"question-option-" + index}>Answer {compound ? index + 1 : letter}</label>
                <textarea name={"option" + index} id={"question-option-" + index} readOnly={quiz?.interaction?.type === "boolean"} defaultValue={quiz?.options[index]} maxLength={1000} rows={2} required />
              </div>
            ))}
          </div>
          <div className="assessment-field">
            <label htmlFor="question-correct">Correct answer</label>
            {compound ? <>
              <small>{quiz?.interaction?.type === "multiple" ? "Enter the correct answer numbers in ascending order, with no spaces." : "Enter answer numbers in the correct sequence, with no spaces."}</small>
              <input name="correct" id="question-correct" defaultValue={quiz?.correct} pattern="[1-5]{2,5}" required />
            </> : <select name="correct" id="question-correct" defaultValue={quiz?.correct ?? ""} required>
              <option value="">Choose an answer</option>
              {letters.map((letter, index) => <option key={letter} value={index}>{letter}</option>)}
            </select>}
          </div>
          <div className="assessment-field">
            <label htmlFor="question-explanation">Answer explanation</label>
            <textarea name="explanation" id="question-explanation" defaultValue={quiz?.explanation} maxLength={8000} rows={4} required />
          </div>
          <div className="assessment-grid">
            <label>Source name<input name="sourceLabel" defaultValue={quiz?.source.label} maxLength={250} required /></label>
            <label>Source URL<input name="sourceUrl" type="url" defaultValue={quiz?.source.url} maxLength={2000} required /></label>
          </div>
          <div className="assessment-field">
            <label htmlFor="question-learn-more">Further reading (optional)</label>
            <textarea name="learnMore" id="question-learn-more" defaultValue={quiz?.learnMore} maxLength={8000} rows={3} />
          </div>
        </>
      ) : (
        <div className="assessment-field">
          <label htmlFor="question-notes">Suggested response</label>
          <textarea name="notes" id="question-notes" defaultValue={interview?.notes} maxLength={8000} rows={5} required />
        </div>
      )}
      <button className="assessment-button">{submit}</button>
    </form>
  );
}
