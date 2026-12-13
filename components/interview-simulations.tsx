"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesColumnIncreasing,
  Check,
  Lightbulb,
  MessagesSquare,
  PenLine,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionHint } from "@/components/question-hint";
import type { InterviewRound } from "@/lib/interviews";
import { scoreResponse } from "@/lib/interview-scoring";
import { practiceInterviews, type PracticeChange } from "@/lib/practice-bank";

type Attempt = { round: number; answers: string[] };

const roleIcons = {
  seo: ChartNoAxesColumnIncreasing,
  geo: MessagesSquare,
  "technical-seo": Wrench,
  "content-writer": PenLine,
};

function ResponseFeedback({ score, notes }: {
  score: ReturnType<typeof scoreResponse>;
  notes: string;
}) {
  return (
    <div className="interview-feedback">
      {score.possible > 0 && <><h4>Key points matched · {score.earned} of {score.possible}</h4>
      <ul>
        {score.points.map(({ label, matched }) => {
          const Icon = matched ? Check : Lightbulb;
          return (
            <li key={label}>
              <Icon size={16} aria-hidden="true" />
              <span><strong>{matched ? "Matched" : "Review"}</strong> · {label}</span>
            </li>
          );
        })}
      </ul></>}
      <h4>Suggested response</h4>
      <p>{notes}</p>
    </div>
  );
}

function ResponseCheck({ answer, round }: {
  answer: string;
  round: InterviewRound;
}) {
  const [checkedAnswer, setCheckedAnswer] = useState<string | null>(null);
  const expanded = checkedAnswer === answer;
  return (
    <div className="interview-check">
      <Button
        type="button"
        variant="outline"
        aria-expanded={expanded}
        disabled={!answer.trim()}
        onClick={() => setCheckedAnswer(expanded ? null : answer)}
      >
        {expanded ? "Hide feedback" : "Check my response"}
      </Button>
      {expanded && (
        <section className="interview-score" aria-label="Response feedback">
          {round.rubric.length > 0 ? <p>Each key point earns one point. This wording-based estimate can miss other valid approaches.</p> : null}
          <ResponseFeedback score={scoreResponse(answer, round.rubric)} notes={round.notes} />
        </section>
      )}
    </div>
  );
}

export function InterviewSimulations({ changes }: { changes: PracticeChange[] }) {
  const interviews = useMemo(() => practiceInterviews(changes), [changes]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<Record<string, Attempt>>({});
  const titleHeading = useRef<HTMLHeadingElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const selected = interviews.find((item) => item.id === selectedId);

  function focusHeading() {
    requestAnimationFrame(() => heading.current?.focus());
  }

  function chooseRole(id: string | null) {
    setSelectedId(id);
    requestAnimationFrame(() => titleHeading.current?.focus());
  }

  if (!selected) {
    return (
      <section className="interview-space" aria-labelledby="interview-title">
        <span className="interview-beta">Beta</span>
        <h1 id="interview-title" ref={titleHeading} tabIndex={-1}>
          Interview simulations
        </h1>
        <p>
          Choose a role and talk through what you’d do in everyday situations
          on the job. Compare your answers with the suggested responses.
        </p>
        {!interviews.length ? <p>No interview questions are published yet.</p> : null}
        <div className="interview-cases">
          {interviews.map((item) => {
            const Icon = roleIcons[item.id];
            const attempt = attempts[item.id];
            const action = !attempt
              ? "Start interview"
              : attempt.round === item.rounds.length
                ? "Review answers"
                : "Resume interview";
            return (
              <article key={item.id} className="interview-panel interview-card">
                <div className="interview-role">
                  <Icon aria-hidden="true" size={19} />
                  {item.role}
                </div>
                <h2>{item.title}</h2>
                <p>{item.brief}</p>
                <div className="interview-card-footer">
                  <span>{item.rounds.length} questions</span>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => chooseRole(item.id)}
                    aria-label={`${action} for ${item.role}`}
                  >
                    {action}
                    <ArrowRight />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  const { id, role, title, rounds } = selected;
  const attempt = attempts[id] ?? { round: 0, answers: [] };
  const round = rounds[attempt.round];
  const answer = attempt.answers[attempt.round] ?? "";
  const scores = round ? [] : rounds.map((item, i) => scoreResponse(attempt.answers[i] ?? "", item.rubric));
  const earned = scores.reduce((total, score) => total + score.earned, 0);
  const possible = scores.reduce((total, score) => total + score.possible, 0);
  function save(next: Attempt) {
    setAttempts((previous) => ({ ...previous, [id]: next }));
  }
  function moveTo(index: number) {
    save({ ...attempt, round: index });
    focusHeading();
  }

  return (
    <section className="interview-space" aria-labelledby="role-interview-title">
      <Button variant="ghost" onClick={() => chooseRole(null)}>
        <ArrowLeft /> All interviews
      </Button>
      <div className="interview-role">
        {role} <span className="interview-beta">Beta</span>
      </div>
      <h1 id="role-interview-title" ref={titleHeading} tabIndex={-1}>
        {title}
      </h1>
      {round ? (
        <form
          className="interview-panel interview-session"
          onSubmit={(event) => {
            event.preventDefault();
            if (answer.trim()) moveTo(attempt.round + 1);
          }}
        >
          <p className="interview-meta">
            Question {attempt.round + 1} of {rounds.length}
          </p>
          <h2 ref={heading} tabIndex={-1}>
            {round.topic}
          </h2>
          <p id="interviewer-prompt">{round.prompt}</p>
          {round.hint && <div className="question-guidance">
            <QuestionHint key={round.prompt} text={round.hint} />
          </div>}
          <label htmlFor="interview-answer">Your response</label>
          <textarea
            id="interview-answer"
            aria-describedby="interviewer-prompt"
            value={answer}
            rows={5}
            onChange={(event) => {
              const answers = [...attempt.answers];
              answers[attempt.round] = event.target.value;
              save({ ...attempt, answers });
            }}
          />
          <ResponseCheck key={attempt.round} answer={answer} round={round} />
          <div className="interview-actions">
            {attempt.round > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => moveTo(attempt.round - 1)}
              >
                <ArrowLeft /> Back
              </Button>
            )}
            <Button
              type="submit"
              className="primary-action"
              disabled={!answer.trim()}
            >
              {attempt.round + 1 === rounds.length
                ? "Finish interview"
                : "Next question"}{" "}
              <ArrowRight />
            </Button>
          </div>
        </form>
      ) : (
        <div className="interview-review">
          <h2 ref={heading} tabIndex={-1}>
            Interview debrief
          </h2>
          {possible > 0 && <div className="interview-score">
            <strong>Estimated score · {earned}/{possible}</strong>
            <p>Each key point matched in your responses earns one point. Compare your reasoning below, especially where different wording may have affected the score.</p>
          </div>}
          {rounds.map((item, index) => (
            <article className="interview-panel" key={index}>
              <h3>{item.topic}</h3>
              <p>{item.prompt}</p>
              <h4>Your response</h4>
              <p className="interview-transcript">{attempt.answers[index]}</p>
              <ResponseFeedback score={scores[index]} notes={item.notes} />
            </article>
          ))}
          <div className="interview-actions">
            <Button
              variant="outline"
              onClick={() => {
                save({ round: 0, answers: [] });
                focusHeading();
              }}
            >
              Practice this interview again
            </Button>
            <Button className="primary-action" onClick={() => chooseRole(null)}>
              Choose another role <ArrowRight />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
