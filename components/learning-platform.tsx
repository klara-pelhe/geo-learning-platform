"use client";

import { Activity, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckCheck,
  ChevronRight,
  Circle,
  CircleDot,
  CircleHelp,
  Clock3,
  Compass,
  ExternalLink,
  GraduationCap,
  Leaf,
  Lightbulb,
  LockKeyhole,
  Search,
  Settings2,
  Sparkles,
  Sprout,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { BonusRound } from "@/components/bonus-round";
import { InterviewSimulations } from "@/components/interview-simulations";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import {
  clusters,
  getQuestions,
  glossary,
  levels,
  topics,
  type Level,
} from "@/lib/quiz";
import {
  beginSession,
  clearSession,
  saveProgress,
  startTimedQuestion,
  moveToQuestion,
  useLearningProgress,
  selectLevel,
  TIMED_OUT,
  type QuizProgress,
} from "@/lib/progress";
import {
  getSessionQuestions,
  getQuizLengths,
  quizModes,
  TIMER_LIMITS,
  type QuizLength,
  type QuizMode,
} from "@/lib/quiz-session";

type View = "learn" | "interviews" | "glossary" | "progress";

function QuestionHint({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const hintId = useId();

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={open}
        aria-controls={hintId}
        onClick={() => setOpen(!open)}
      >
        <Lightbulb aria-hidden="true" />
        {open ? "Hide hint" : "Show hint"}
      </Button>
      <p id={hintId} hidden={!open} className="quiz-hint-text">
        {text}
      </p>
    </>
  );
}

function LearnMore({ text }: { text: string }) {
  const content: ReactNode[] = [];
  let offset = 0;

  const links = text.matchAll(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g);
  for (const match of links) {
    const [markdown, label, url] = match;
    content.push(text.slice(offset, match.index));
    content.push(
      <a key={match.index} href={url} target="_blank" rel="noreferrer">
        {label}
      </a>,
    );
    offset = match.index + markdown.length;
  }

  return (
    <div className="answer-learn-more">
      <h4>Want to learn more?</h4>
      <p>
        {content}
        {text.slice(offset)}
      </p>
    </div>
  );
}

const navigation = [
  { id: "learn" as const, label: "Learning path", icon: Compass },
  { id: "interviews" as const, label: "Interview simulations", icon: BriefcaseBusiness },
  { id: "glossary" as const, label: "Glossary", icon: BookOpen },
  {
    id: "progress" as const,
    label: "My progress",
    icon: ChartNoAxesColumnIncreasing,
  },
];

function ChameleonLogo({ small = false }: { small?: boolean }) {
  return (
    <Image
      className={cn("chameleon-logo", small && "chameleon-logo-small")}
      src="/happy-chameleon-green-pointed.png"
      width={48}
      height={48}
      sizes={small ? "28px" : "(max-width: 760px) 38px, 56px"}
      alt=""
      aria-hidden="true"
    />
  );
}

function DiscoveryArt() {
  return (
    <div className="discovery-art" aria-hidden="true">
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="orbit orbit-three" />
      <span className="art-dot dot-one" />
      <span className="art-dot dot-two" />
      <span className="art-plus">+</span>
      <div className="art-node search-node">
        <Search size={23} strokeWidth={1.6} />
      </div>
      <div className="discovered-card">
        <span className="mini-brand">
          <ChameleonLogo small />
        </span>
        <div>
          <span>Your next big idea</span>
          <small>Ready to be discovered.</small>
        </div>
        <span className="art-check">
          <Check size={13} />
        </span>
      </div>
      <div className="art-node sparkle-node">
        <Sparkles size={25} strokeWidth={1.5} />
      </div>
      <div className="art-caption">
        <span /> A clearer path to visibility
      </div>
    </div>
  );
}

function TopicBreakdown({
  progress,
  bank = false,
}: {
  progress: QuizProgress;
  bank?: boolean;
}) {
  const questions = bank
    ? getQuestions(progress.level)
    : getSessionQuestions(progress);
  const answers = bank
    ? questions.map((question) => progress.seen[question.id] ?? null)
    : progress.answers;
  return (
    <div className="topic-breakdown">
      {topics
        .filter((topic) =>
          questions.some((question) => question.topic === topic),
        )
        .map((topic) => {
          const group = questions
            .map((question, index) => ({ ...question, index }))
            .filter((question) => question.topic === topic);
          const correct = group.filter(
            (question) => answers[question.index] === question.correct,
          ).length;
          return (
            <div key={topic}>
              <div className="between">
                <span>{topic}</span>
                <span>
                  {correct} / {group.length} correct
                </span>
              </div>
              <Progress
                value={(correct / group.length) * 100}
                aria-label={`${topic}: ${correct} of ${group.length} correct`}
              />
            </div>
          );
        })}
    </div>
  );
}

function QuestionCountdown({
  deadline,
  limit,
}: {
  deadline: number;
  limit: number;
}) {
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.ceil((deadline - Date.now()) / 1000)),
  );
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 100);
    return () => window.clearInterval(interval);
  }, [deadline]);

  return (
    <div className={cn("question-timer", remaining <= 3 && "timer-urgent")}>
      <span role="timer" aria-live="off">
        <Clock3 size={15} aria-hidden="true" /> {remaining}s remaining
      </span>
      <Progress
        value={(remaining / limit) * 100}
        aria-label="Answer time remaining"
      />
    </div>
  );
}

function QuizSetup({
  level,
  initialMode,
  initialQuizLength,
  initialTimeLimit,
  renderLevelPicker,
  onStart,
}: {
  level: Level;
  initialMode: QuizMode;
  initialQuizLength: QuizLength;
  initialTimeLimit: number | null;
  renderLevelPicker: (mode: QuizMode) => ReactNode;
  onStart: (sessionId: string) => void;
}) {
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [preferredLength, setPreferredLength] = useState(initialQuizLength);
  const lengths = getQuizLengths(mode);
  const quizLength = lengths.includes(preferredLength) ? preferredLength : lengths[0];
  const [timeLimit, setTimeLimit] = useState<number | null>(initialTimeLimit);
  const levelLabel = levels.find((item) => item.id === level)!.label;
  const modeLabel = quizModes.find((item) => item.id === mode)!.label;

  return (
    <div className="quiz-setup-flow">
      <section className="quiz-setup" aria-labelledby="quiz-setup-heading">
        <h2 id="quiz-setup-heading" className="quiz-picker-heading">
          Set up your quiz
        </h2>
        <div role="group" aria-label="Quiz topic" className="quiz-topic-options">
          {quizModes.map((item) => {
            const selected = mode === item.id;
            const SelectionIcon = selected ? CircleDot : Circle;
            return (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                aria-describedby={`quiz-focus-${item.id}`}
                aria-pressed={selected}
                onClick={() => setMode(item.id)}
                className="quiz-topic-option"
              >
                <SelectionIcon
                  className="quiz-selection-icon"
                  aria-hidden="true"
                />
                <strong>{item.label}</strong>
                <span
                  id={`quiz-focus-${item.id}`}
                  className="quiz-topic-description"
                >
                  {item.description}
                </span>
              </button>
            );
          })}
        </div>
        <div className="quiz-settings">
          <div className="quiz-mode">
            <span className="quiz-mode-label" id="setup-length-label">
              Questions per quiz
            </span>
            <div
              className="quiz-mode-options"
              role="group"
              aria-labelledby="setup-length-label"
            >
              {lengths.map((length) => (
                <Button
                  key={length}
                  variant="outline"
                  aria-pressed={quizLength === length}
                  onClick={() => setPreferredLength(length)}
                >
                  {length} questions
                </Button>
              ))}
            </div>
          </div>
          <div className="quiz-mode">
            <span className="quiz-mode-label" id="setup-pace-label">
              Pace
            </span>
            <div
              className="quiz-mode-options"
              role="group"
              aria-labelledby="setup-pace-label"
            >
              <Button
                variant="outline"
                aria-pressed={timeLimit === null}
                onClick={() => setTimeLimit(null)}
              >
                Untimed
              </Button>
              <Button
                variant="outline"
                aria-pressed={timeLimit !== null}
                onClick={() => setTimeLimit(timeLimit ?? 15)}
              >
                Timed
              </Button>
              {timeLimit !== null && (
                <label className="timer-limit">
                  Seconds per answer
                  <select
                    value={timeLimit}
                    onChange={(event) => setTimeLimit(Number(event.target.value))}
                  >
                    {TIMER_LIMITS.map((seconds) => (
                      <option key={seconds} value={seconds}>
                        {seconds}s
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          </div>
        </div>
      </section>
      {renderLevelPicker(mode)}
      <div className="quiz-setup-footer">
        <Button
          className="primary-action quiz-action-pulse"
          onClick={() => {
            const sessionId = beginSession(level, mode, quizLength, timeLimit);
            if (sessionId) onStart(sessionId);
          }}
        >
          Start quiz
        </Button>
        <p role="status">
          {levelLabel} · {modeLabel} · {quizLength} questions ·{" "}
          {timeLimit === null ? "Untimed" : `Timed (${timeLimit}s per answer)`}
        </p>
      </div>
    </div>
  );
}

export function LearningPlatform() {
  const learning = useLearningProgress();
  const [openQuizSessionId, setOpenQuizSessionId] = useState<string | null>(null);
  const { sessionId } = learning.attempts[learning.level];
  return (
    <LevelWorkspace
      key={`${learning.level}:${sessionId ?? "setup"}`}
      learning={learning}
      quizOpen={sessionId !== null && sessionId === openQuizSessionId}
      setOpenQuizSessionId={setOpenQuizSessionId}
    />
  );
}

function LevelWorkspace({
  learning,
  quizOpen,
  setOpenQuizSessionId,
}: {
  learning: ReturnType<typeof useLearningProgress>;
  quizOpen: boolean;
  setOpenQuizSessionId: (sessionId: string | null) => void;
}) {
  const progress = learning.attempts[learning.level];
  const bankQuestions = getQuestions(progress.level);
  const questions = getSessionQuestions(progress);
  const bankAnswered = Object.keys(progress.seen).length;
  const bankPercentage = Math.round(
    (bankAnswered / bankQuestions.length) * 100,
  );
  const modeLabel = quizModes.find((mode) => mode.id === progress.mode)!.label;
  const level = levels.find((item) => item.id === progress.level)!;
  const [view, setView] = useState<View>("learn");
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const hasUnfinishedQuiz = progress.sessionId !== null && !progress.complete;
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const questionContent = useRef<HTMLDivElement>(null);
  const answerFeedback = useRef<HTMLElement>(null);
  const resumeQuizButton = useRef<HTMLButtonElement>(null);
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const answeredCount = progress.answers.filter(
    (answer) => answer !== null,
  ).length;
  const correctCount = progress.answers.filter(
    (answer, index) => answer === questions[index].correct,
  ).length;
  const percentage = Math.round(
    (answeredCount / (questions.length || 1)) * 100,
  );
  const question = questions[progress.cursor] ?? bankQuestions[0];
  const recorded = progress.answers[progress.cursor] ?? null;
  const submitted = recorded !== null;
  const answer = submitted ? String(recorded) : selected;
  const isCorrect = recorded === question.correct;
  const timedOut = recorded === TIMED_OUT;
  const source = question.source;

  useEffect(() => {
    // Start legacy paused timers when the learner resumes their quiz.
    if (
      quizOpen &&
      !progress.complete &&
      progress.timeLimit !== null &&
      progress.deadline === null &&
      !submitted
    )
      startTimedQuestion(progress.level);
  }, [progress, quizOpen, submitted]);

  useEffect(() => {
    if (progress.deadline === null) return;
    function expire() {
      if (Date.now() < progress.deadline!) return;
      const answers = [...progress.answers];
      answers[progress.cursor] = TIMED_OUT;
      saveProgress({ ...progress, answers, deadline: null });
    }
    const timeout = window.setTimeout(
      expire,
      Math.max(0, progress.deadline - Date.now()),
    );
    // A background tab may throttle timers; reconcile as soon as it is revisited.
    document.addEventListener("visibilitychange", expire);
    window.addEventListener("focus", expire);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", expire);
      window.removeEventListener("focus", expire);
    };
  }, [progress]);

  function changeView(next: View) {
    setView(next);
    window.scrollTo({ top: 0 });
  }
  function setQuizOpen(open: boolean) {
    setOpenQuizSessionId(open ? progress.sessionId : null);
  }
  function changeLevel(next: Level) {
    if (next === progress.level || progress.deadline !== null) return;
    setOpenQuizSessionId(null);
    selectLevel(next);
  }
  function moveTo(index: number) {
    if (progress.deadline !== null) return;
    moveToQuestion(progress.level, index);
    setSelected(null);
    requestAnimationFrame(() => {
      questionContent.current?.scrollTo(0, 0);
      questionHeading.current?.focus({ preventScroll: true });
    });
  }
  function checkAnswer() {
    if (selected === null || submitted) return;
    const answers = [...progress.answers];
    answers[progress.cursor] =
      progress.deadline !== null && Date.now() >= progress.deadline
        ? TIMED_OUT
        : Number(selected);
    saveProgress({ ...progress, answers, deadline: null });
    requestAnimationFrame(() => {
      answerFeedback.current?.focus({ preventScroll: true });
      answerFeedback.current?.scrollIntoView({ block: "start" });
    });
  }
  function nextQuestion() {
    if (answeredCount === questions.length)
      saveProgress({ ...progress, complete: true });
    else if (progress.cursor === questions.length - 1)
      moveTo(progress.answers.findIndex((answer) => answer === null));
    else moveTo(progress.cursor + 1);
  }
  function restart() {
    clearSession(progress.level);
    setSelected(null);
    setView("learn");
    setRestartOpen(false);
    window.scrollTo({ top: 0 });
  }

  const renderLevelPicker = (mode: QuizMode) => (
    <section className="level-picker" aria-labelledby="level-picker-title">
      <div className="level-picker-heading">
        <h2 id="level-picker-title" className="quiz-picker-heading">
          {view === "learn" && hasUnfinishedQuiz
            ? "Switch level"
            : "Choose your level"}
        </h2>
        <span>
          {bankQuestions.length} questions in this level
        </span>
      </div>
      <div className="level-options">
        {levels.map((item) => {
          const count = Object.keys(learning.attempts[item.id].seen).length;
          const bankSize = getQuestions(item.id).length;
          const selected = item.id === level.id;
          const SelectionIcon = selected ? CircleDot : Circle;
          return (
            <button
              key={item.id}
              type="button"
              className="level-option"
              aria-label={`${item.label} level`}
              aria-describedby={`${item.id}-level-description ${item.id}-level-progress`}
              aria-pressed={selected}
              disabled={progress.deadline !== null}
              onClick={() => changeLevel(item.id)}
            >
              <span className="level-option-top">
                <strong>{item.label}</strong>
                <SelectionIcon
                  className="quiz-selection-icon"
                  aria-hidden="true"
                />
              </span>
              <span
                id={`${item.id}-level-description`}
                className="level-description"
              >
                {mode === "ai-practice" ? item.practiceDescription : item.description}
              </span>
              <span
                id={`${item.id}-level-progress`}
                className="level-option-progress"
              >
                {count} / {bankSize} explored
              </span>
              <Progress
                value={(count / bankSize) * 100}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
      {progress.deadline !== null && (
        <p className="level-lock-note">
          Finish this timed question before switching levels or quizzes.
        </p>
      )}
    </section>
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <aside className="sidebar">
        <Link className="brand" href="/" aria-label="Happy Chameleon home">
          <ChameleonLogo />
          <span className="brand-name">
            Happy
            <br />
            Chameleon
          </span>
        </Link>
        <div className="sidebar-tagline">
          A little curiosity. A happy learning journey from SEO to GEO.
        </div>
        <div className="nav-label">YOUR WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              aria-label={label}
              variant="ghost"
              className={cn("nav-button", view === id && "nav-active")}
              onClick={() => changeView(id)}
              aria-current={view === id ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.7} />
              <span>{label}</span>
              {id === "interviews" && <span className="interview-beta">Beta</span>}
              {view === id && <span className="nav-active-dot" />}
            </Button>
          ))}
        </nav>
        <div className="sidebar-course">
          <div className="between">
            <span>YOUR CURRENT LEVEL</span>
            <Sprout size={15} />
          </div>
          <div className="level-title">{level.label}</div>
          <p>{level.description}</p>
          <Progress
            value={bankPercentage}
            aria-label={`${level.label} bank ${bankPercentage}% explored`}
          />
          <div className="between level-caption">
            <span>Bank explored</span>
            <span>
              {bankAnswered} / {bankQuestions.length}
            </span>
          </div>
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-sparkle">
              <Sparkles size={18} />
            </span>
            <p>
              The way we search is changing.
              <br />
              <strong>Let’s learn what’s next.</strong>
            </p>
          </div>
          <Separator />
          <Button
            variant="ghost"
            className="help-button"
            onClick={() => setHelpOpen(true)}
          >
            <CircleHelp size={17} /> A little guidance{" "}
            <ArrowUpRight size={15} />
          </Button>
          <div className="sidebar-footer">Made for curious minds.</div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span className="desktop-only">Workspace</span>
            <ChevronRight className="desktop-only" size={13} />
            <span>{navigation.find((item) => item.id === view)?.label}</span>
          </div>
          <div className="topbar-right">
            <span className="growth-note">
              <span className="live-dot" /> Your growth starts here
            </span>
            <ThemeSwitcher />
            <span className="profile-icon">
              <Sprout size={18} />
            </span>
          </div>
        </header>
        <main id="main-content" className="main-content">
          <Activity mode={view === "interviews" ? "visible" : "hidden"}>
            <InterviewSimulations />
          </Activity>
          {view !== "interviews" && <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow">
                <span /> THE HAPPY CHAMELEON LEARNING SPACE
              </div>
              <h1>
                {view === "glossary" ? (
                  <>
                    Big terms.
                    <br />
                    <em>Simple meanings.</em>
                  </>
                ) : view === "progress" ? (
                  <>
                    Look how far
                    <br />
                    <em>you’re growing.</em>
                  </>
                ) : (
                  <>
                    Adapt like a chameleon.
                    <br />
                    <em>From SEO to GEO.</em>
                  </>
                )}
              </h1>
              <p>
                {view === "glossary"
                  ? "A little clarity goes a long way. Get to know the language of search and AI."
                  : view === "progress"
                    ? "Every question is a step forward. Here’s what you’ve learned along the way."
                    : "A little curiosity. A happy learning journey from SEO to GEO."}
              </p>
            </div>
            <DiscoveryArt />
          </section>}

          {view === "learn" && hasUnfinishedQuiz && (
            <Card className="quiz-card resume-card">
              <CardContent>
                <div>
                  <h2>Your quiz is in progress</h2>
                  <p>
                    {answeredCount} of {questions.length} questions answered.
                    {progress.deadline !== null && " Your timer is still running."}
                  </p>
                </div>
                <div className="resume-actions">
                  <Button
                    ref={resumeQuizButton}
                    className="primary-action quiz-action-pulse"
                    onClick={() => setQuizOpen(true)}
                  >
                    Resume quiz <ArrowRight size={16} />
                  </Button>
                  <Button
                    variant="link"
                    className="resume-restart"
                    disabled={progress.deadline !== null}
                    onClick={() => setRestartOpen(true)}
                  >
                    or restart the quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {view === "learn" && progress.sessionId === null ? (
            <QuizSetup
              level={progress.level}
              initialMode={progress.mode}
              initialQuizLength={progress.quizLength}
              initialTimeLimit={progress.timeLimit}
              renderLevelPicker={renderLevelPicker}
              onStart={setOpenQuizSessionId}
            />
          ) : (
            (view === "learn" || view === "progress") && renderLevelPicker(progress.mode)
          )}

          {view === "learn" && (
            <>
              {progress.sessionId !== null && (
                <>
                  <div className="section-heading">
                    <div>
                      <span className="section-number">
                        0{levels.indexOf(level) + 1}
                      </span>
                      <h2>{level.title}</h2>
                      <Badge variant="secondary" className="quiz-status-badge">
                        {level.label}
                      </Badge>
                    </div>
                    <span
                      className="section-meta"
                      data-question-count={`${questions.length} questions`}
                    >
                      <Clock3 size={14} /> {modeLabel} quiz · {questions.length}{" "}
                      questions
                    </span>
                  </div>
                  <div className="session-summary">
                    <span>
                      {modeLabel} · {questions.length} questions in this quiz
                    </span>
                    <Button
                      variant="ghost"
                      disabled={progress.deadline !== null}
                      onClick={() => setRestartOpen(true)}
                    >
                      Change quiz
                    </Button>
                  </div>
                </>
              )}
              <div
                className={cn(
                  "learning-grid",
                  !progress.complete && "learning-grid-setup",
                )}
              >
                <div className="quiz-column" hidden={!progress.complete}>
                  {progress.sessionId !== null && progress.complete && (
                    <Card className="quiz-card results-card">
                      <CardContent>
                        <div className="result-symbol">
                          <Trophy size={29} strokeWidth={1.5} />
                        </div>
                        <div className="eyebrow">
                          {level.label.toUpperCase()} ·{" "}
                          {modeLabel.toUpperCase()} QUIZ COMPLETE
                        </div>
                        <h2 ref={resultsHeading} tabIndex={-1}>
                          {correctCount / questions.length >= 0.8
                            ? "You’re sending strong signals."
                            : "A little wiser. A step ahead."}
                        </h2>
                        <p>
                          You’ve completed this {questions.length}-question quiz.
                          Keep exploring the bank in another session.
                        </p>
                        <div className="result-score">
                          <strong>
                            {correctCount}
                            <span> / {questions.length}</span>
                          </strong>
                          <span>questions answered correctly</span>
                        </div>
                        <TopicBreakdown progress={progress} />
                        {progress.mode !== "ai-practice" && <BonusRound progress={progress} />}
                        <Button
                          className="primary-action"
                          onClick={() =>
                            document
                              .getElementById("answer-review")
                              ?.scrollIntoView()
                          }
                        >
                          Review your answers <ArrowDown size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setRestartOpen(true)}
                        >
                          Start another quiz
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                  <Dialog
                    open={hasUnfinishedQuiz && quizOpen}
                    onOpenChange={setQuizOpen}
                    disablePointerDismissal
                  >
                    <DialogContent
                      className="quiz-dialog"
                      overlayClassName="quiz-dialog-overlay"
                      aria-modal="true"
                      initialFocus={questionHeading}
                      finalFocus={() =>
                        progress.complete
                          ? resultsHeading.current
                          : resumeQuizButton.current
                      }
                      showCloseButton={false}
                    >
                      <div className="quiz-card-top">
                        <div className="quiz-dialog-heading">
                          <DialogTitle>
                            {level.label} {modeLabel} quiz
                          </DialogTitle>
                          <DialogClose render={<Button variant="ghost" />}>
                            Close quiz <X aria-hidden="true" />
                          </DialogClose>
                        </div>
                        <div className="quiz-dialog-progress">
                          <span className="question-counter">
                            Question{" "}
                            <strong>
                              {String(progress.cursor + 1).padStart(2, "0")}
                            </strong>{" "}
                            <span>/ {questions.length}</span>
                          </span>
                          <Progress
                            value={percentage}
                            aria-label={`${answeredCount} of ${questions.length} questions answered`}
                          />
                        </div>
                      </div>
                      <div ref={questionContent} className="question-content">
                        {progress.deadline !== null &&
                          progress.timeLimit !== null && (
                            <QuestionCountdown
                              key={progress.deadline}
                              deadline={progress.deadline}
                              limit={progress.timeLimit}
                            />
                          )}
                        <Badge variant="outline" className="topic-badge">
                          {question.topic === "SEO · Content" ? (
                            <Search size={12} />
                          ) : question.topic === "GEO" ? (
                            <Sparkles size={12} />
                          ) : question.topic === "SEO · Technical" ? (
                            <Settings2 size={12} />
                          ) : (
                            <BookOpen size={12} />
                          )}
                          {question.topic}
                        </Badge>
                        <h3 ref={questionHeading} tabIndex={-1}>
                          {question.prompt}
                        </h3>
                        <div className="question-guidance">
                          <p className="question-hint">Choose one answer.</p>
                          {question.hint && !submitted && (
                            <QuestionHint key={question.id} text={question.hint} />
                          )}
                        </div>
                        <RadioGroup
                          aria-label={question.prompt}
                          value={answer ?? ""}
                          onValueChange={(value) =>
                            setSelected(String(value))
                          }
                          disabled={submitted}
                          className="answer-options"
                        >
                          {question.options.map((option, index) => (
                            <label
                              key={`${question.id}-${index}`}
                              className={cn(
                                "answer-option",
                                answer === String(index) && "option-selected",
                                submitted &&
                                  index === question.correct &&
                                  "option-correct",
                                submitted &&
                                  recorded === index &&
                                  !isCorrect &&
                                  "option-wrong",
                                submitted && "option-submitted",
                              )}
                            >
                              <span className="answer-letter" aria-hidden="true">
                                {String.fromCharCode(65 + index)}
                              </span>
                              <span className="answer-text">{option}</span>
                              {submitted && index === question.correct ? (
                                <>
                                  <span className="sr-only">Correct answer</span>
                                  <Check
                                    className="answer-feedback-icon"
                                    size={19}
                                    aria-hidden="true"
                                  />
                                </>
                              ) : submitted && recorded === index ? (
                                <>
                                  <span className="sr-only">Your answer, incorrect</span>
                                  <X
                                    className="answer-feedback-icon"
                                    size={19}
                                    aria-hidden="true"
                                  />
                                </>
                              ) : (
                                <RadioGroupItem
                                  value={String(index)}
                                  aria-label={option}
                                />
                              )}
                            </label>
                          ))}
                        </RadioGroup>
                        {submitted && (
                          <div
                            className={cn(
                              "answer-explanation",
                              !isCorrect && "explanation-incorrect",
                            )}
                            role="status"
                          >
                            <span className="explanation-icon">
                              {isCorrect ? (
                                <Check size={17} />
                              ) : (
                                <Lightbulb size={17} />
                              )}
                            </span>
                            <div>
                              <strong ref={answerFeedback} tabIndex={-1}>
                                {timedOut
                                  ? "Time’s up. Let’s learn from this one."
                                  : isCorrect
                                    ? "That’s right. A strong start!"
                                    : "One to remember. You’re here to learn."}
                              </strong>
                              {timedOut && (
                                <p>
                                  Correct answer:{" "}
                                  {question.options[question.correct]}
                                </p>
                              )}
                              {question.learnMore ? (
                                <LearnMore text={question.learnMore} />
                              ) : (
                                <p>{question.explanation}</p>
                              )}
                              <a
                                className="explanation-source"
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <span>{source.label}</span>
                                <ExternalLink size={14} aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        )}
                        <div className="question-actions">
                          <Button
                            variant="ghost"
                            disabled={
                              progress.cursor === 0 ||
                              progress.deadline !== null
                            }
                            onClick={() => moveTo(progress.cursor - 1)}
                            className="back-button"
                          >
                            <ArrowLeft size={15} /> Previous
                          </Button>
                          {submitted ? (
                            <Button
                              onClick={nextQuestion}
                              className="primary-action"
                            >
                              {answeredCount === questions.length
                                ? "See my results"
                                : "Next question"}
                              <ArrowRight size={16} />
                            </Button>
                          ) : (
                            <Button
                              disabled={selected === null}
                              onClick={checkAnswer}
                              className="primary-action"
                            >
                              Check answer <ArrowRight size={16} />
                            </Button>
                          )}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <div className="encouragement">
                    <span>
                      <Lightbulb size={19} strokeWidth={1.6} />
                    </span>
                    <div>
                      <strong>
                        {level.id === "beginner"
                          ? "Curiosity is your only prerequisite."
                          : "Build on what you know."}
                      </strong>
                      <p>
                        Pick another topic to keep practicing.
                      </p>
                    </div>
                  </div>
                </div>
                <aside className="learning-aside">
                  <Card className="path-card">
                    <CardContent>
                      <div className="path-heading">
                        <h3>Your learning path</h3>
                        <span className="path-icon">
                          <Leaf size={16} />
                        </span>
                      </div>
                      <p>
                        Your {bankQuestions.length}-question bank. Explore it
                        across short quizzes.
                      </p>
                      <div className="path-steps">
                        {topics.map((topic, index) => {
                          const group = bankQuestions
                            .map((question, questionIndex) => ({
                              ...question,
                              questionIndex,
                            }))
                            .filter((question) => question.topic === topic);
                          const done = group.every(
                            (question) =>
                              progress.seen[question.id] !== undefined,
                          );
                          const active =
                            progress.sessionId !== null &&
                            !progress.complete &&
                            question.topic === topic;
                          const Icon = [
                            Search,
                            Settings2,
                            Target,
                            Sparkles,
                            ChartNoAxesColumnIncreasing,
                            Lightbulb,
                          ][index];
                          return (
                            <div
                              aria-current={active ? "step" : undefined}
                              className={cn(
                                "path-step",
                                active && "path-step-active",
                                done && "path-step-done",
                              )}
                              key={topic}
                            >
                              <span className="step-marker">
                                {done ? (
                                  <Check size={15} />
                                ) : (
                                  String(index + 1).padStart(2, "0")
                                )}
                              </span>
                              <span className="step-content">
                                <span className="step-title">
                                  <span className="step-topic">{topic}</span>
                                  {active && (
                                    <Badge variant="secondary" className="quiz-status-badge">
                                      You’re here
                                    </Badge>
                                  )}
                                </span>
                                <span className="step-detail">
                                  {clusters[index].description}
                                </span>
                                <span className="step-count">
                                  <Icon size={11} />{" "}
                                  {
                                    group.filter(
                                      (item) =>
                                        progress.seen[item.id] !== undefined,
                                    ).length
                                  }
                                  /{group.length} answered{" "}
                                  {done && <span>COMPLETE</span>}
                                </span>
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <Separator />
                      <div className="path-summary">
                        <span>
                          {bankAnswered} of {bankQuestions.length} explored
                        </span>
                        <strong>{bankPercentage}%</strong>
                      </div>
                      <Progress
                        value={bankPercentage}
                        aria-label={`Question bank ${bankPercentage}% explored`}
                      />
                    </CardContent>
                  </Card>
                  <Card className="next-card">
                    <CardContent>
                      <span className="next-card-icon">
                        <GraduationCap size={23} strokeWidth={1.6} />
                      </span>
                      <Badge variant="outline">YOUR NEXT STEP</Badge>
                      <h3>
                        {level.id === "expert"
                          ? "Keep your knowledge sharp."
                          : "Ready to go deeper?"}
                      </h3>
                      <p>
                        {level.id === "expert"
                          ? "Revisit a cluster or review your answers to strengthen your judgment."
                          : "Your next level is ready. Each level keeps its own progress."}
                      </p>
                      <Button
                        variant="outline"
                        disabled={progress.deadline !== null}
                        onClick={() =>
                          level.id === "expert"
                            ? setRestartOpen(true)
                            : changeLevel(
                                level.id === "beginner"
                                  ? "intermediate"
                                  : "expert",
                              )
                        }
                      >
                        {level.id === "expert"
                          ? "Set up another quiz"
                          : `Explore ${level.id === "beginner" ? "intermediate" : "expert"}`}{" "}
                        <ArrowRight size={14} />
                      </Button>
                    </CardContent>
                  </Card>
                </aside>
              </div>
              {progress.complete && (
                <Card id="answer-review" className="review-card">
                  <CardContent>
                    <div className="review-heading">
                      <h2>A little reflection goes a long way.</h2>
                      <p>Revisit every answer and take the ideas with you.</p>
                    </div>
                    <Accordion>
                      {questions.map((item, index) => (
                        <AccordionItem value={item.id} key={item.id}>
                          <AccordionTrigger
                            aria-description={
                              progress.answers[index] === item.correct
                                ? "Correct"
                                : "Incorrect"
                            }
                          >
                            <span className="review-question">
                              <span
                                className={cn(
                                  "review-status",
                                  progress.answers[index] === item.correct
                                    ? "review-correct"
                                    : "review-incorrect",
                                )}
                              >
                                {progress.answers[index] === item.correct ? (
                                  <Check size={14} aria-hidden="true" />
                                ) : (
                                  <X size={14} aria-hidden="true" />
                                )}
                              </span>
                              <span>
                                {index + 1}. {item.prompt}
                              </span>
                            </span>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="review-answer">
                              <p>
                                Your answer:{" "}
                                <strong>
                                  {progress.answers[index] === TIMED_OUT
                                    ? "Time ran out"
                                    : item.options[progress.answers[index]!]}
                                </strong>
                              </p>
                              {progress.answers[index] !== item.correct && (
                                <p>
                                  Correct answer:{" "}
                                  <strong>{item.options[item.correct]}</strong>
                                </p>
                              )}
                              <p>{item.explanation}</p>
                              <a
                                href={item.source.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Read the source <ExternalLink size={14} aria-hidden="true" />
                              </a>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {view === "glossary" && (
            <section className="glossary-section">
              <div className="section-heading">
                <div>
                  <BookOpen size={20} />
                  <h2>A handy little glossary</h2>
                  <Badge variant="secondary">{glossary.length} terms</Badge>
                </div>
              </div>
              <div className="glossary-search">
                <Search size={18} />
                <Input
                  aria-label="Search glossary"
                  placeholder="Find a term or an idea…"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="glossary-grid">
                {glossary
                  .filter((item) =>
                    `${item.term} ${item.meaning} ${item.category}`
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                  )
                  .map((item) => (
                    <Card className="glossary-card" key={item.term}>
                      <CardContent>
                        <Badge variant="outline" className="topic-badge">
                          {item.category}
                        </Badge>
                        <h3>{item.term}</h3>
                        <p>{item.meaning}</p>
                      </CardContent>
                    </Card>
                  ))}
              </div>
              {!glossary.some((item) =>
                `${item.term} ${item.meaning} ${item.category}`
                  .toLowerCase()
                  .includes(query.toLowerCase()),
              ) && (
                <div className="empty-state">
                  <Search size={28} />
                  <h3>No terms found</h3>
                  <p>
                    Try a different word, or explore all {glossary.length}{" "}
                    terms.
                  </p>
                  <Button variant="outline" onClick={() => setQuery("")}>
                    Clear search
                  </Button>
                </div>
              )}
            </section>
          )}

          {view === "progress" && (
            <section>
              <div className="section-heading">
                <div>
                  <Sprout size={20} />
                  <h2>Your growth, at a glance</h2>
                </div>
              </div>
              <div className="stats-grid">
                {[
                  {
                    label: "Questions explored",
                    value: `${bankAnswered} / ${bankQuestions.length}`,
                    icon: BookOpen,
                  },
                  {
                    label: "Latest correct answers",
                    value: String(
                      bankQuestions.filter(
                        (question) =>
                          progress.seen[question.id] === question.correct,
                      ).length,
                    ),
                    icon: CheckCheck,
                  },
                  {
                    label: `${level.label} bank explored`,
                    value: `${bankPercentage}%`,
                    icon: Target,
                  },
                ].map(({ label, value, icon: Icon }) => (
                  <Card className="stat-card" key={label}>
                    <CardContent>
                      <Icon size={21} />
                      <strong>{value}</strong>
                      <span>{label}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Card className="progress-card">
                <CardContent>
                  <h3>
                    {progress.complete
                      ? "Your quiz is complete."
                      : answeredCount
                        ? "Keep your momentum going."
                        : "Your first step is waiting."}
                  </h3>
                  <p>
                    {progress.complete
                      ? "Review your answers or try again to strengthen what you’ve learned."
                      : progress.deadline !== null
                        ? "Your question timer is still running. Return to the quiz to answer or review the explanation."
                        : progress.sessionId
                          ? "Pick up your quiz right where you left off."
                          : "Choose a focus and length for your next quiz."}
                  </p>
                  <TopicBreakdown progress={progress} bank />
                  <Button
                    className="primary-action"
                    onClick={() => {
                      changeView("learn");
                      setQuizOpen(true);
                    }}
                  >
                    {progress.complete
                      ? "View my results"
                      : hasUnfinishedQuiz
                        ? "Continue quiz"
                        : "Explore this level"}
                    <ArrowRight size={16} />
                  </Button>
                  {answeredCount > 0 && (
                    <Button
                      variant="ghost"
                      onClick={() => setRestartOpen(true)}
                    >
                      Set up another quiz
                    </Button>
                  )}
                  <span className="local-storage-note">
                    <LockKeyhole size={12} /> Progress is saved in this browser.
                    No account needed.
                  </span>
                </CardContent>
              </Card>
            </section>
          )}

          <footer className="main-footer">
            <span>Built for the way we search now.</span>
            <span>
              SEO <span>·</span> GEO <span>·</span> AI visibility{" "}
              <Sparkles size={12} />
            </span>
          </footer>
        </main>
      </div>

      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="guidance-dialog">
          <DialogHeader>
            <span className="dialog-icon">
              <Sprout size={24} />
            </span>
            <DialogTitle>A little guidance to get you going.</DialogTitle>
            <DialogDescription>
              Happy Chameleon is your starting point for understanding SEO, GEO,
              AEO, AI visibility, and AI models. Start at beginner, intermediate, or
              expert.
            </DialogDescription>
          </DialogHeader>
          <div className="guidance-steps">
            <p>
              <strong>01. Follow your curiosity.</strong> Choose SEO, GEO, Mixed, or AI in Practice for a quiz of 15, 20, or 30 questions.
              AI in Practice also offers a quick 3-question round.
            </p>
            <p>
              <strong>02. Learn a little each time.</strong> Every answer comes
              with an explanation and a source to explore.
            </p>
            <p>
              <strong>03. Make it your own pace.</strong> Choose no timer or 15,
              20, or 30 seconds per answer before starting. Each timed question
              starts automatically when it appears. Timed questions keep
              counting if you leave or reload. Your answers are saved in this
              browser.
            </p>
          </div>
          <Button className="primary-action" onClick={() => setHelpOpen(false)}>
            Let’s get learning <ArrowRight size={16} />
          </Button>
        </DialogContent>
      </Dialog>
      <Dialog open={restartOpen} onOpenChange={setRestartOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set up another quiz?</DialogTitle>
            <DialogDescription>
              This replaces the current quiz with a new setup. Your bank
              coverage and progress in other levels are kept. Unanswered
              questions are prioritised in the next quiz.
            </DialogDescription>
          </DialogHeader>
          <div className="restart-actions">
            <Button variant="outline" onClick={() => setRestartOpen(false)}>
              Keep this quiz
            </Button>
            <Button onClick={restart}>
              Continue to quiz setup <ArrowRight size={15} />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
