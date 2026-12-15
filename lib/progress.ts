"use client";

import { extraTime, validResponse, type QuizItem } from "./quiz-format";

import { useMemo, useSyncExternalStore } from "react";
import { getQuestions, levels, type Level, type QuestionSets } from "@/lib/quiz";
import { bonusCases } from "@/lib/bonus-cases";
import {
  chooseQuestionIds,
  DEFAULT_QUIZ_LENGTH,
  getModeTopics,
  isQuizLength,
  quizModes,
  TIMER_LIMITS,
  type QuizLength,
  type QuizMode,
} from "@/lib/quiz-session";

export type QuizProgress = {
  version: 4;
  level: Level;
  sessionId: string | null;
  mode: QuizMode;
  quizLength: QuizLength;
  questionIds: string[];
  answers: (number | null)[];
  seen: Record<string, number>;
  questionRevisions?: Record<string, string>;
  cursor: number;
  complete: boolean;
  completedAt?: number;
  certificateName?: string;
  bonusAnswers?: number[];
  timeLimit: number | null;
  deadline: number | null;
};
type LearningProgress = {
  version: 4;
  level: Level;
  attempts: Record<Level, QuizProgress>;
};
export const TIMED_OUT = -1;
const key = "signal:quiz:v4";
let memory: string | null = null;
let storageUnavailable = false;

export function freshProgress(level: Level = "beginner", bank?: QuestionSets): QuizProgress {
  return {
    version: 4,
    level,
    sessionId: null,
    mode: "mixed",
    quizLength: DEFAULT_QUIZ_LENGTH,
    questionIds: [],
    answers: [],
    seen: {},
    questionRevisions: currentRevisions(level, bank),
    cursor: 0,
    complete: false,
    timeLimit: null,
    deadline: null,
  };
}
function currentRevisions(level: Level, bank?: QuestionSets): Record<string, string> {
  return Object.fromEntries(
    getQuestions(level, bank).map((question) => [question.id, question.revision]),
  );
}
function freshLearning(bank?: QuestionSets): LearningProgress {
  return {
    version: 4,
    level: "beginner",
    attempts: {
      beginner: freshProgress("beginner", bank),
      intermediate: freshProgress("intermediate", bank),
      expert: freshProgress("expert", bank),
    },
  };
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("signal-progress", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("signal-progress", callback);
  };
}
function snapshot() {
  if (storageUnavailable) return memory;
  try {
    return (
      window.localStorage.getItem(key) ??
      window.localStorage.getItem("signal:quiz:v3")
    );
  } catch {
    return memory;
  }
}
function validAnswer(value: unknown, item: QuizItem): value is number {
  return (
    value === TIMED_OUT || (typeof value === "number" && validResponse(item, value))
  );
}
function recoverSeen(
  value: unknown,
  level: Level,
  revisions: Record<string, string>,
  bank?: QuestionSets,
): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const byId = new Map(
    getQuestions(level, bank).map((question) => [question.id, question]),
  );
  return Object.fromEntries(
    Object.entries(value).filter(
      ([id, answer]) =>
        byId.has(id) &&
        validAnswer(answer, byId.get(id)!) &&
        revisions[id] === byId.get(id)!.revision,
    ),
  );
}
function validAttempt(value: unknown, level: Level, savedRevisions: Record<string, string>, bank?: QuestionSets): value is QuizProgress {
  if (!value || typeof value !== "object") return false;
  const p = value as QuizProgress;
  if (
    p.version !== 4 ||
    p.level !== level ||
    !quizModes.some((mode) => mode.id === p.mode)
  )
    return false;
  if (!Array.isArray(p.questionIds) || !Array.isArray(p.answers)) return false;
  const allowedTopics = getModeTopics(p.mode);
  const allowedIds = new Map(
    getQuestions(level, bank)
      .filter((question) => allowedTopics.includes(question.topic))
      .map((question) => [question.id, question]),
  );
  const revisions = currentRevisions(level, bank);
  const idle = p.sessionId === null;
  return (
    (idle ||
      (typeof p.sessionId === "string" &&
        p.sessionId.length > 0 &&
        p.sessionId.length < 100)) &&
    isQuizLength(p.quizLength, p.mode) &&
    p.questionIds.length === (idle ? 0 : p.quizLength) &&
    new Set(p.questionIds).size === p.questionIds.length &&
    p.questionIds.every((id) => allowedIds.has(id)) &&
    p.questionIds.every((id) => savedRevisions[id] === revisions[id]) &&
    p.answers.length === p.questionIds.length &&
    p.answers.every((answer, i) => answer === null || validAnswer(answer, allowedIds.get(p.questionIds[i])!)) &&
    Number.isInteger(p.cursor) &&
    p.cursor >= 0 &&
    p.cursor < Math.max(1, p.answers.length) &&
    typeof p.complete === "boolean" &&
    (!idle || !p.complete) &&
    (p.timeLimit === null ||
      TIMER_LIMITS.some((limit) => limit === p.timeLimit)) &&
    (p.deadline === null ||
      (!idle &&
        Number.isSafeInteger(p.deadline) &&
        p.deadline > 0 &&
        p.timeLimit !== null &&
        !p.complete &&
        p.answers[p.cursor] === null)) &&
    (!p.complete || p.answers.every((answer) => answer !== null))
  );
}
function recoverBonusAnswers(progress: QuizProgress): number[] {
  if (!progress.complete || !Array.isArray(progress.bonusAnswers)) return [];
  const decisions = bonusCases[progress.level].decisions;
  const answers: number[] = [];
  for (const [index, answer] of progress.bonusAnswers.entries()) {
    const decision = decisions[index];
    if (!decision || !Number.isInteger(answer) || answer < 0 || answer >= decision.options.length) break;
    answers.push(answer);
  }
  return answers;
}
function readProgress(raw: string | null, bank?: QuestionSets): LearningProgress {
  const state = freshLearning(bank);
  if (!raw) return state;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 3 && parsed?.version !== 4) return state;
    if (levels.some((level) => level.id === parsed.level))
      state.level = parsed.level;
    for (const { id } of levels) {
      let saved = parsed.attempts?.[id];
      // Preserve older attempts with obsolete short limits, without extending a running deadline.
      if (
        saved &&
        Number.isInteger(saved.timeLimit) &&
        saved.timeLimit >= 1 &&
        saved.timeLimit < 15
      )
        saved = { ...saved, timeLimit: 15 };
      if (parsed.version === 3) {
        // The first 100 entries retain the original bank order and stable IDs.
        if (
          saved?.version === 3 &&
          saved.level === id &&
          Array.isArray(saved.answers) &&
          saved.answers.length === 100
        ) {
          getQuestions(id)
            .slice(0, 100)
            .forEach((question, index) => {
              if (!question.interaction && validAnswer(saved.answers[index], question) && state.attempts[id].questionRevisions?.[question.id] === question.revision)
                state.attempts[id].seen[question.id] = saved.answers[index];
            });
        }
      } else {
        if (saved && saved.quizLength === undefined) {
          // Existing attempts from before the selector used 30 questions.
          saved = {
            ...saved,
            quizLength: saved.sessionId === null ? DEFAULT_QUIZ_LENGTH : 30,
          };
        }
        const revisions = saved?.questionRevisions ?? currentRevisions(id);
        const seen = recoverSeen(saved?.seen, id, revisions, bank);
        state.attempts[id] = validAttempt(saved, id, revisions, bank)
          ? {
              ...saved,
              seen,
              bonusAnswers: recoverBonusAnswers(saved),
              completedAt:
                typeof saved.completedAt === "number" && Number.isFinite(new Date(saved.completedAt).getTime())
                  ? saved.completedAt
                  : undefined,
              certificateName:
                typeof saved.certificateName === "string" ? saved.certificateName.trim() : undefined,
            }
          : { ...freshProgress(id, bank), seen };
      }
    }
  } catch {
    /* Recover corrupt attempts without losing other levels. */
  }
  return state;
}
function writeProgress(state: LearningProgress) {
  memory = JSON.stringify(state);
  try {
    window.localStorage.setItem(key, memory);
  } catch {
    storageUnavailable = true;
  }
  window.dispatchEvent(new Event("signal-progress"));
}
export function saveProgress(progress: QuizProgress, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  const seen = { ...progress.seen };
  progress.answers.forEach((answer, index) => {
    if (answer !== null) seen[progress.questionIds[index]] = answer;
  });
  state.attempts[progress.level] = {
    ...progress,
    seen,
    questionRevisions: currentRevisions(progress.level, bank),
  };
  writeProgress(state);
}
export function setCertificateName(level: Level, sessionId: string, name: string, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  const attempt = state.attempts[level];
  if (attempt.sessionId !== sessionId || !attempt.complete) return;
  state.attempts[level] = { ...attempt, certificateName: name.trim() };
  writeProgress(state);
}
function deadlineFor(level: Level, id: string, seconds: number, bank?: QuestionSets) {
  const question = getQuestions(level, bank).find(q => q.id === id)!;
  return Date.now() + seconds * extraTime(question) * 1000;
}

export function beginSession(
  level: Level,
  mode: QuizMode,
  quizLength: QuizLength,
  timeLimit: number | null = null,
  bank?: QuestionSets,
) {
  const state = readProgress(snapshot(), bank);
  const previous = state.attempts[level];
  if (
    state.level !== level ||
    previous.sessionId !== null ||
    !isQuizLength(quizLength, mode) ||
    (timeLimit !== null && !TIMER_LIMITS.some((limit) => limit === timeLimit))
  )
    return;
  const questionIds = chooseQuestionIds(level, mode, previous.seen, quizLength, bank);
  if (questionIds.length !== quizLength) return;
  const sessionId = crypto.randomUUID();
  state.attempts[level] = {
    ...freshProgress(level, bank),
    sessionId,
    mode,
    quizLength,
    questionIds,
    answers: questionIds.map(() => null),
    seen: previous.seen,
    timeLimit,
    deadline: timeLimit === null ? null : deadlineFor(level, questionIds[0], timeLimit, bank),
  };
  writeProgress(state);
  return sessionId;
}
export function clearSession(level: Level, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  const previous = state.attempts[level];
  if (previous.deadline !== null) return;
  state.attempts[level] = {
    ...freshProgress(level, bank),
    seen: previous.seen,
    timeLimit: previous.timeLimit,
    mode: previous.mode,
    quizLength: previous.quizLength,
  };
  writeProgress(state);
}
export function submitBonusAnswer(
  level: Level,
  sessionId: string,
  decisionIndex: number,
  answer: number,
  bank?: QuestionSets,
) {
  const state = readProgress(snapshot(), bank);
  const progress = state.attempts[level];
  const answers = progress.bonusAnswers ?? [];
  const decision = bonusCases[level].decisions[decisionIndex];
  if (
    state.level !== level ||
    progress.sessionId !== sessionId ||
    !progress.complete ||
    decisionIndex !== answers.length ||
    !decision ||
    !Number.isInteger(answer) ||
    answer < 0 || answer >= decision.options.length
  ) return;
  state.attempts[level] = { ...progress, bonusAnswers: [...answers, answer] };
  writeProgress(state);
}
export function startTimedQuestion(level: Level, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  const progress = state.attempts[level];
  if (
    state.level !== level ||
    progress.sessionId === null ||
    progress.timeLimit === null ||
    progress.deadline !== null ||
    progress.complete ||
    progress.answers[progress.cursor] !== null
  )
    return;
  state.attempts[level] = {
    ...progress,
    deadline: deadlineFor(level, progress.questionIds[progress.cursor], progress.timeLimit, bank),
  };
  writeProgress(state);
}
export function selectLevel(level: Level, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  if (state.attempts[state.level].deadline !== null) return;
  state.level = level;
  writeProgress(state);
}
export function moveToQuestion(level: Level, index: number, bank?: QuestionSets) {
  const state = readProgress(snapshot(), bank);
  const progress = state.attempts[level];
  if (
    state.level !== level ||
    progress.sessionId === null ||
    progress.deadline !== null ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= progress.questionIds.length
  )
    return;
  state.attempts[level] = {
    ...progress,
    cursor: index,
    complete: false,
    deadline:
      progress.timeLimit !== null && progress.answers[index] === null
        ? deadlineFor(level, progress.questionIds[index], progress.timeLimit, bank)
        : null,
  };
  writeProgress(state);
}
export function useLearningProgress(bank?: QuestionSets) {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => readProgress(raw, bank), [raw, bank]);
}
