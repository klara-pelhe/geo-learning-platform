"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChartNoAxesColumnIncreasing,
  MessagesSquare,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { interviews } from "@/lib/interviews";

type Attempt = { round: number; answers: string[] };

const roleIcons = {
  seo: ChartNoAxesColumnIncreasing,
  geo: MessagesSquare,
  "technical-seo": Wrench,
};

export function InterviewSimulations() {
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
          on the job. Compare your answers with the suggested responses at the end.
        </p>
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
          <p>
            Compare your reasoning with the suggested responses. What evidence
            would lead you to a different decision?
          </p>
          {rounds.map((item, index) => (
            <article className="interview-panel" key={item.topic}>
              <h3>{item.topic}</h3>
              <p>{item.prompt}</p>
              <h4>Your response</h4>
              <p className="interview-transcript">{attempt.answers[index]}</p>
              <h4>Suggested response</h4>
              <p>{item.notes}</p>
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
