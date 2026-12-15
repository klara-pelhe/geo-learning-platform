import type { QuizItem } from "../quiz-format";

export type AssessmentKind = "quiz" | "interview";

export type AssessmentQuestion =
  | (QuizItem & { id: string; topic: string; prompt: string; correct: number; explanation: string })
  | { id: string; topic: string; prompt: string; notes: string };

export type QuestionChoice = Pick<AssessmentQuestion, "id" | "topic" | "prompt"> & { group: string };

export function assessmentEditPath(id: string) {
  return "/assessments?edit=" + id;
}

export function isId(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value);
}

export function readEmail(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= 254 && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ? email : null;
}

export function textField(form: FormData, name: string, max: number) {
  const value = form.get(name);
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text.length > 0 && text.length <= max ? text : null;
}

export function hasExpired(expiresAt: string) {
  return Date.parse(expiresAt) <= Date.now();
}

export const questionLimit = 30;
export const questionRequestLimit = 10;
export const responseLimit = 4000;
