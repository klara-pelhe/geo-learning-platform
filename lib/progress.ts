"use client";

import { useMemo, useSyncExternalStore } from "react";
import { questions } from "@/lib/quiz";

export type QuizProgress = {
  version: 2;
  answers: (number | null)[];
  cursor: number;
  complete: boolean;
  timeLimit: number | null;
  deadline: number | null;
};
export const TIMED_OUT = -1;
export const TIMER_LIMITS = [10, 15, 20] as const;
const key = "signal:foundations:v2";
let memory: string | null = null;
let storageUnavailable = false;

export function freshProgress(): QuizProgress {
  return {
    version: 2,
    answers: questions.map(() => null),
    cursor: 0,
    complete: false,
    timeLimit: null,
    deadline: null,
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
    return window.localStorage.getItem(key);
  } catch {
    return memory;
  }
}

export function saveProgress(progress: QuizProgress) {
  memory = JSON.stringify(progress);
  try {
    window.localStorage.setItem(key, memory);
  } catch {
    // Quota or privacy restrictions can block writes while reads still work.
    storageUnavailable = true;
  }
  window.dispatchEvent(new Event("signal-progress"));
}

export function useQuizProgress() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    if (!raw) return freshProgress();
    try {
      const parsed = JSON.parse(raw);
      // Existing untimed attempts remain valid when timer settings are absent.
      parsed.timeLimit ??= null;
      parsed.deadline ??= null;
      if (
        parsed.version !== 2 ||
        !Array.isArray(parsed.answers) ||
        parsed.answers.length !== questions.length ||
        !parsed.answers.every(
          (answer: unknown) =>
            answer === null ||
            (Number.isInteger(answer) &&
              Number(answer) >= TIMED_OUT &&
              Number(answer) < 4),
        ) ||
        !Number.isInteger(parsed.cursor) ||
        parsed.cursor < 0 ||
        parsed.cursor >= questions.length ||
        typeof parsed.complete !== "boolean" ||
        (parsed.timeLimit !== null &&
          (!Number.isInteger(parsed.timeLimit) ||
            parsed.timeLimit < 1 ||
            parsed.timeLimit > TIMER_LIMITS[TIMER_LIMITS.length - 1])) ||
        (parsed.deadline !== null &&
          (!Number.isSafeInteger(parsed.deadline) ||
            parsed.deadline <= 0 ||
            parsed.timeLimit === null ||
            parsed.complete ||
            parsed.answers[parsed.cursor] !== null)) ||
        (parsed.complete &&
          parsed.answers.some((answer: unknown) => answer === null))
      )
        return freshProgress();
      // Keep saved answers and active deadlines when upgrading older timer settings.
      if (parsed.timeLimit !== null) {
        parsed.timeLimit = TIMER_LIMITS.find(
          (seconds) => seconds >= parsed.timeLimit,
        );
      }
      return parsed as QuizProgress;
    } catch {
      return freshProgress();
    }
  }, [raw]);
}
