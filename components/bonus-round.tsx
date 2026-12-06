"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, Lightbulb, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QuestionHint } from "@/components/question-hint";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { bonusCases, bonusPoints, type BonusDecision } from "@/lib/bonus-cases";
import { submitBonusAnswer, type QuizProgress } from "@/lib/progress";
import type { QuestionSets } from "@/lib/quiz";
import { cn } from "@/lib/utils";

function DecisionFeedback({ decision, choice, number, compact = false }: {
  decision: BonusDecision;
  choice: number;
  number: number;
  compact?: boolean;
}) {
  const points = bonusPoints(decision, choice);
  const verdict = ["Incorrect", "Partial credit", "Correct"][points];
  const label = `Decision ${number} · ${verdict} · ${points}/2 points`;
  const feedback = (
    <>
      <p>{decision.prompt}</p>
      {points < 2 && <p><b>Your choice:</b> {decision.options[choice]}</p>}
      {points === 1 && <p>{decision.partialCredit?.reason}</p>}
      <p><b>Best answer:</b> {decision.options[decision.correct]}</p>
      <p>{decision.explanation}</p>
    </>
  );
  if (compact) {
    return (
      <details className="bonus-last-decision">
        <summary>{label}</summary>
        {feedback}
      </details>
    );
  }
  const Icon = points === 2 ? Check : Lightbulb;
  return (
    <div className={cn("answer-explanation", points < 2 && "explanation-incorrect")}>
      <Icon className="explanation-icon" size={17} aria-hidden="true" />
      <div><strong>{label}</strong>{feedback}</div>
    </div>
  );
}

export function BonusRound({ progress, questionSets }: { progress: QuizProgress; questionSets: QuestionSets }) {
  const { title, setup, decisions } = bonusCases[progress.level];
  const answers = progress.bonusAnswers ?? [];
  const index = answers.length;
  const decision = decisions[index];
  const previous = decisions[index - 1];
  const score = answers.filter((answer, i) => answer === decisions[i].correct).length;
  const points = answers.reduce((total, choice, i) => total + bonusPoints(decisions[i], choice), 0);
  const result = `Bonus complete · ${score} of ${decisions.length} best choices`;
  const quality = `Decision score · ${points}/${decisions.length * 2} points`;
  const [selection, setSelection] = useState<{ index: number; value: string }>();
  const selected = selection?.index === index ? selection.value : "";
  const heading = useRef<HTMLHeadingElement>(null);
  const body = useRef<HTMLDivElement>(null);

  function lockAnswer() {
    if (selected === "" || progress.sessionId === null) return;
    submitBonusAnswer(progress.level, progress.sessionId, index, Number(selected), questionSets);
    requestAnimationFrame(() => {
      body.current?.scrollTo(0, 0);
      heading.current?.focus({ preventScroll: true });
    });
  }

  return (
    <section className="bonus-card" aria-label="Optional bonus">
      <div className="bonus-label"><Sparkles size={15} aria-hidden="true" /> Optional bonus</div>
      <h3>{title}</h3>
      <p>{decision ? `${decisions.length} scenario questions` : quality}</p>
      <Dialog disablePointerDismissal>
        <DialogTrigger render={<Button variant="outline" />}>
          {decision ? (index ? "Resume bonus case" : "Play bonus case") : "Review bonus feedback"}
          <ArrowRight size={16} aria-hidden="true" />
        </DialogTrigger>
        <DialogContent
          className="quiz-dialog"
          overlayClassName="quiz-dialog-overlay"
          initialFocus={heading}
          showCloseButton={false}
        >
          <div className="quiz-card-top">
            <div className="quiz-dialog-heading">
              <DialogTitle>{title}</DialogTitle>
              <DialogClose render={<Button variant="ghost" />}>
                Close bonus <X aria-hidden="true" />
              </DialogClose>
            </div>
            <div className="quiz-dialog-progress">
              <span className="question-counter">
                {decision ? `Decision ${index + 1} of ${decisions.length}` : "Case feedback"}
              </span>
              <Progress
                value={100 * index / decisions.length}
                aria-label={`${index} of ${decisions.length} bonus questions answered`}
              />
            </div>
          </div>
          <div ref={body} className="question-content bonus-content">
            {decision ? (
              <>
                <p>{setup}</p>
                {previous && (
                  <DecisionFeedback key={previous.prompt} decision={previous} choice={answers[index - 1]} number={index} compact />
                )}
                {decision.clue && (
                  <div className="bonus-clue">
                    <h4>New clue</h4>
                    {decision.deviceBreakdown ? (
                      <table>
                        <caption>{decision.clue}</caption>
                        <thead>
                          <tr><th scope="col">Device</th><th scope="col">Impressions</th><th scope="col">Clicks</th></tr>
                        </thead>
                        <tbody>
                          {decision.deviceBreakdown.map(([device, impressions, clicks]) => (
                            <tr key={device}><th scope="row">{device}</th><td>{impressions}</td><td>{clicks}</td></tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <p>{decision.clue}</p>}
                  </div>
                )}
                <h3 ref={heading} tabIndex={-1}>{decision.prompt}</h3>
                <div className="question-guidance">
                  <QuestionHint key={decision.prompt} text={decision.hint} />
                </div>
                <RadioGroup
                  key={index}
                  aria-label={decision.prompt}
                  className="answer-options"
                  value={selected}
                  onValueChange={(value) => setSelection({ index, value: String(value) })}
                >
                  {decision.options.map((option, i) => (
                    <label key={option} className={cn("answer-option", selected === String(i) && "option-selected")}>
                      <span className="answer-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                      <span className="answer-text">{option}</span>
                      <RadioGroupItem value={String(i)} aria-label={option} />
                    </label>
                  ))}
                </RadioGroup>
                <div className="question-actions">
                  <Button className="primary-action" disabled={selected === ""} onClick={lockAnswer}>
                    {index + 1 === decisions.length ? "See case feedback" : "Lock in answer"}
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <h3 ref={heading} tabIndex={-1}>{result}</h3>
                <p><strong>{quality}</strong></p>
                <p>The best choice earns two points. A useful but incomplete step earns one.</p>
                {decisions.map((item, i) => (
                  <DecisionFeedback key={item.prompt} decision={item} choice={answers[i]} number={i + 1} />
                ))}
                <div className="question-actions">
                  <DialogClose render={<Button className="primary-action" />}>Back to results</DialogClose>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
