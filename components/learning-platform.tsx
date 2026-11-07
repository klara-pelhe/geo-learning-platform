"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesColumnIncreasing,
  Check,
  CheckCheck,
  ChevronRight,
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
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { ThemeSwitcher } from "@/components/theme-switcher";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { glossary, questions, sources, topics } from "@/lib/quiz";
import {
  freshProgress,
  saveProgress,
  useQuizProgress,
  type QuizProgress,
} from "@/lib/progress";

type View = "learn" | "glossary" | "progress";
const navigation = [
  { id: "learn" as const, label: "Learning path", icon: Compass },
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

function TopicBreakdown({ progress }: { progress: QuizProgress }) {
  return (
    <div className="topic-breakdown">
      {topics.map((topic) => {
        const group = questions
          .map((question, index) => ({ ...question, index }))
          .filter((question) => question.topic === topic);
        const correct = group.filter(
          (question) => progress.answers[question.index] === question.correct,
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

export function LearningPlatform() {
  const progress = useQuizProgress();
  const [view, setView] = useState<View>("learn");
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [helpOpen, setHelpOpen] = useState(false);
  const [restartOpen, setRestartOpen] = useState(false);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const answeredCount = progress.answers.filter(
    (answer) => answer !== null,
  ).length;
  const correctCount = progress.answers.filter(
    (answer, index) => answer === questions[index].correct,
  ).length;
  const percentage = Math.round((answeredCount / questions.length) * 100);
  const question = questions[progress.cursor];
  const recorded = progress.answers[progress.cursor];
  const submitted = recorded !== null;
  const answer = submitted ? String(recorded) : selected;
  const isCorrect = recorded === question.correct;
  const source = sources[question.source];

  function changeView(next: View) {
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function moveTo(index: number) {
    saveProgress({ ...progress, cursor: index });
    setSelected(null);
    requestAnimationFrame(() => questionHeading.current?.focus());
  }
  function checkAnswer() {
    if (selected === null || submitted) return;
    const answers = [...progress.answers];
    answers[progress.cursor] = Number(selected);
    saveProgress({ ...progress, answers });
  }
  function nextQuestion() {
    if (progress.cursor === questions.length - 1)
      saveProgress({ ...progress, complete: true });
    else moveTo(progress.cursor + 1);
  }
  function restart() {
    saveProgress(freshProgress());
    setSelected(null);
    setView("learn");
    setRestartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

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
              {view === id && <span className="nav-active-dot" />}
            </Button>
          ))}
        </nav>
        <div className="sidebar-course">
          <div className="between">
            <span>YOUR CURRENT LEVEL</span>
            <Sprout size={15} />
          </div>
          <div className="level-title">Just getting started</div>
          <p>Every expert begins with the basics.</p>
          <Progress
            value={percentage}
            aria-label={`Foundations ${percentage}% complete`}
          />
          <div className="between level-caption">
            <span>Foundations</span>
            <span>{percentage}%</span>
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
          <section className="hero">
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
          </section>

          {view === "learn" && (
            <>
              <div className="section-heading">
                <div>
                  <span className="section-number">01</span>
                  <h2>The foundations</h2>
                  <Badge variant="secondary" className="beginner-badge">
                    <span /> Beginner
                  </Badge>
                </div>
                <span
                  className="section-meta"
                  data-question-count={`${questions.length} questions`}
                >
                  <Clock3 size={14} /> 10–15 min{" "}
                  <span className="meta-dot">·</span> {questions.length} questions
                </span>
              </div>
              <div className="learning-grid">
                <div className="quiz-column">
                  {progress.complete ? (
                    <Card className="quiz-card results-card">
                      <CardContent>
                        <div className="result-symbol">
                          <Trophy size={29} strokeWidth={1.5} />
                        </div>
                        <div className="eyebrow">FOUNDATIONS COMPLETE</div>
                        <h2>
                          {correctCount / questions.length >= 0.8
                            ? "You’re sending strong signals."
                            : "A little wiser. A step ahead."}
                        </h2>
                        <p>
                          You’ve taken your first step toward understanding
                          search and AI visibility.
                        </p>
                        <div className="result-score">
                          <strong>
                            {correctCount}
                            <span> / {questions.length}</span>
                          </strong>
                          <span>questions answered correctly</span>
                        </div>
                        <TopicBreakdown progress={progress} />
                        <Button
                          className="primary-action"
                          onClick={() =>
                            document
                              .getElementById("answer-review")
                              ?.scrollIntoView({ behavior: "smooth" })
                          }
                        >
                          Review your answers <ArrowDown size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          onClick={() => setRestartOpen(true)}
                        >
                          Try the quiz again
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="quiz-card">
                      <div className="quiz-card-top">
                        <div className="between">
                          <span>
                            <span className="quiz-status-dot" /> FOUNDATIONS
                            QUIZ
                          </span>
                          <span className="question-counter">
                            Question{" "}
                            <strong>
                              {String(progress.cursor + 1).padStart(2, "0")}
                            </strong>{" "}
                            <span>/ {questions.length}</span>
                          </span>
                        </div>
                        <Progress
                          value={percentage}
                          aria-label={`${answeredCount} of ${questions.length} questions answered`}
                        />
                      </div>
                      <CardContent className="question-content">
                        <Badge variant="outline" className="topic-badge">
                          {question.topic === "SEO basics" ? (
                            <Search size={12} />
                          ) : question.topic === "GEO & AI" ? (
                            <Sparkles size={12} />
                          ) : question.topic === "Technical SEO" ? (
                            <Settings2 size={12} />
                          ) : (
                            <BookOpen size={12} />
                          )}
                          {question.topic}
                        </Badge>
                        <h3 ref={questionHeading} tabIndex={-1}>
                          {question.prompt}
                        </h3>
                        <p className="question-hint">
                          A small question to build a big foundation. Choose one
                          answer.
                        </p>
                        <RadioGroup
                          aria-label={question.prompt}
                          value={answer ?? ""}
                          onValueChange={(value) => setSelected(String(value))}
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
                              <span className="answer-letter">
                                {String.fromCharCode(65 + index)}
                              </span>
                              <span className="answer-text">{option}</span>
                              {submitted && index === question.correct ? (
                                <Check
                                  className="answer-feedback-icon"
                                  size={19}
                                />
                              ) : submitted && recorded === index ? (
                                <X className="answer-feedback-icon" size={19} />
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
                              <strong>
                                {isCorrect
                                  ? "That’s right. A strong start!"
                                  : "One to remember. You’re here to learn."}
                              </strong>
                              <p>{question.explanation}</p>
                              <a
                                href={source.url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {source.label} <ExternalLink size={11} />
                              </a>
                            </div>
                          </div>
                        )}
                        <div className="question-actions">
                          <Button
                            variant="ghost"
                            disabled={progress.cursor === 0}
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
                              {progress.cursor === questions.length - 1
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
                      </CardContent>
                      <div className="quiz-card-footer">
                        <span>
                          <LockKeyhole size={12} /> No timer. No pressure. Just
                          progress.
                        </span>
                        <span className="save-status">
                          <CheckCheck size={14} />{" "}
                          {answeredCount
                            ? "Progress saved"
                            : "Go at your own pace"}
                        </span>
                      </div>
                    </Card>
                  )}
                  <div className="encouragement">
                    <span>
                      <Lightbulb size={19} strokeWidth={1.6} />
                    </span>
                    <div>
                      <strong>Curiosity is your only prerequisite.</strong>
                      <p>
                        New to all of this? You’re in exactly the right place.
                        Learn as you go.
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
                      <p>Four small chapters. One solid start.</p>
                      <div className="path-steps">
                        {topics.map((topic, index) => {
                          const group = questions
                            .map((question, questionIndex) => ({
                              ...question,
                              questionIndex,
                            }))
                            .filter((question) => question.topic === topic);
                          const done = group.every(
                            (question) =>
                              progress.answers[question.questionIndex] !== null,
                          );
                          const active =
                            !progress.complete &&
                            question.topic === topic;
                          const Icon =
                            index === 0
                              ? Search
                              : index === 1
                                ? Sparkles
                                : index === 2
                                  ? Target
                                  : Settings2;
                          return (
                            <div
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
                              <div>
                                <span className="step-topic">
                                  {index === 0
                                    ? "SEO essentials"
                                    : index === 1
                                      ? "GEO & AI discovery"
                                      : index === 2
                                        ? "Content that earns trust"
                                        : "Technical SEO"}
                                </span>
                                <span className="step-detail">
                                  {index === 0
                                    ? "Get to know search"
                                    : index === 1
                                      ? "Meet the new way to be found"
                                      : index === 2
                                        ? "Create something worth finding"
                                        : "Help search engines access your site"}
                                </span>
                                <span className="step-count">
                                  <Icon size={11} /> {group.length} questions{" "}
                                  {active && <span>YOU’RE HERE</span>}
                                  {done && <span>COMPLETE</span>}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <Separator />
                      <div className="path-summary">
                        <span>
                          {answeredCount} of {questions.length} answered
                        </span>
                        <strong>{percentage}%</strong>
                      </div>
                      <Progress
                        value={percentage}
                        aria-label={`Learning path ${percentage}% complete`}
                      />
                    </CardContent>
                  </Card>
                  <Card className="next-card">
                    <CardContent>
                      <span className="next-card-icon">
                        <GraduationCap size={23} strokeWidth={1.6} />
                      </span>
                      <Badge variant="outline">ON THE HORIZON</Badge>
                      <h3>A foundation to grow on.</h3>
                      <p>
                        Deeper lessons. New challenges.
                        <br />
                        Your next level is taking shape.
                      </p>
                      <span className="coming-soon">
                        <LockKeyhole size={12} /> More levels coming soon
                      </span>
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
                          <AccordionTrigger>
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
                                  <Check size={14} />
                                ) : (
                                  <X size={14} />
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
                                  {item.options[progress.answers[index]!]}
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
                                href={sources[item.source].url}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Read the source <ExternalLink size={12} />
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
                  <Badge variant="secondary">12 terms</Badge>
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
                  <p>Try a different word, or explore all 12 terms.</p>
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
                    value: `${answeredCount} / ${questions.length}`,
                    icon: BookOpen,
                  },
                  {
                    label: "Correct answers",
                    value: String(correctCount),
                    icon: CheckCheck,
                  },
                  {
                    label: "Foundations complete",
                    value: `${percentage}%`,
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
                      ? "Your foundation is in place."
                      : answeredCount
                        ? "Keep your momentum going."
                        : "Your first step is waiting."}
                  </h3>
                  <p>
                    {progress.complete
                      ? "Review your answers or try again to strengthen what you’ve learned."
                      : "There’s no rush. Pick up your quiz right where you left off."}
                  </p>
                  <TopicBreakdown progress={progress} />
                  <Button
                    className="primary-action"
                    onClick={() => changeView("learn")}
                  >
                    {progress.complete
                      ? "View my results"
                      : answeredCount
                        ? "Continue learning"
                        : "Explore the foundations"}
                    <ArrowRight size={16} />
                  </Button>
                  {answeredCount > 0 && (
                    <Button
                      variant="ghost"
                      onClick={() => setRestartOpen(true)}
                    >
                      Reset quiz progress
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
              and AI visibility. No experience needed.
            </DialogDescription>
          </DialogHeader>
          <div className="guidance-steps">
            <p>
              <strong>01. Follow your curiosity.</strong> Answer {questions.length}{" "}
              short questions. Pick one answer, then check it.
            </p>
            <p>
              <strong>02. Learn a little each time.</strong> Every answer comes
              with an explanation and a source to explore.
            </p>
            <p>
              <strong>03. Make it your own pace.</strong> Your answers are saved
              in this browser. Come back whenever you’re ready.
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
            <DialogTitle>A fresh start?</DialogTitle>
            <DialogDescription>
              This resets your {questions.length} answers and current score in
              this browser so you can try the foundations again.
            </DialogDescription>
          </DialogHeader>
          <div className="restart-actions">
            <Button variant="outline" onClick={() => setRestartOpen(false)}>
              Keep my progress
            </Button>
            <Button onClick={restart}>
              Start fresh <ArrowRight size={15} />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
