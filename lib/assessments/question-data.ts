import "server-only";

import { cache } from "react";
import { interviews } from "@/lib/interviews";
import { levels, questions } from "@/lib/quiz";
import { database } from "./data";
import type { BankQuestion, QuestionDraft } from "./question-bank";
import type { AssessmentKind, AssessmentQuestion, QuestionChoice } from "./shared";

const base = new Map<string, BankQuestion>();
for (const { id, ...entry } of questions) {
  base.set(id, { id, entry: { ...entry, kind: "quiz" }, archived: false, version: 0 });
}
for (const { id: roleId, rounds } of interviews) {
  rounds.forEach(({ topic, prompt, hint, notes }, index) => {
    const id = roleId + "/" + (index + 1);
    base.set(id, { id, entry: { kind: "interview", roleId, topic, prompt, hint, notes }, archived: false, version: 0 });
  });
}
export const getQuestionBank = cache(async () => {
  const db = database();
  const changed: BankQuestion[] = [];
  const pageSize = 500;
  let after = "";
  for (;;) {
    const { data, error } = await db.from("assessment_question_bank").select("id,entry,archived,version")
      .gt("id", after).order("id").limit(pageSize).returns<BankQuestion[]>();
    if (error) throw new Error("Could not load the question bank", { cause: error });
    changed.push(...data);
    if (data.length < pageSize) break;
    after = data[data.length - 1].id;
  }
  const bank = new Map(base);
  for (const item of changed) bank.set(item.id, item);
  return { bank, changed };
});

export function questionGroup(entry: QuestionDraft) {
  return entry.kind === "quiz"
    ? levels.find(({ id }) => id === entry.level)!.label
    : interviews.find(({ id }) => id === entry.roleId)!.role;
}

export async function assessmentCatalog() {
  const { bank } = await getQuestionBank();
  const catalog: Record<AssessmentKind, QuestionChoice[]> = {
    quiz: [], interview: [],
  };
  for (const item of bank.values()) {
    if (item.archived) continue;
    const { id, entry: { kind, topic, prompt } } = item;
    catalog[kind].push({ id, group: questionGroup(item.entry), topic, prompt });
  }
  return catalog;
}

export async function snapshotQuestions(kind: AssessmentKind, selected: string[], saved: AssessmentQuestion[] = []): Promise<AssessmentQuestion[]> {
  const existing = new Map(saved.map((item) => [item.id, item]));
  const { bank } = await getQuestionBank();
  return selected.flatMap<AssessmentQuestion>((id) => {
    const previous = existing.get(id);
    if (previous) return [previous];
    const item = bank.get(id);
    if (!item || item.archived || item.entry.kind !== kind) return [];
    const { entry } = item;
    const { topic, prompt } = entry;
    return entry.kind === "quiz"
      ? [{ id, topic, prompt, options: entry.options, interaction: entry.interaction, context: entry.context, correct: entry.correct, explanation: entry.explanation }]
      : [{ id, topic, prompt, notes: entry.notes }];
  });
}
