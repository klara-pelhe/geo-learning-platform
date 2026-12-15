import { interviews } from "./interviews";
import { questionRevision } from "./question-markdown";
import { defaultQuestionSets, questions, type QuestionSets } from "./quiz";
import type { BankQuestion } from "./assessments/question-bank";

export type PracticeChange = Pick<BankQuestion, "id" | "entry" | "archived">;

export function practiceQuizBank(changes: PracticeChange[]): QuestionSets {
  const edits = changes.filter(({ entry }) => entry.kind === "quiz");
  if (!edits.length) return defaultQuestionSets;
  const bank = new Map(questions.map((question) => [question.id, question]));
  for (const { id, entry, archived } of edits) {
    if (entry.kind !== "quiz") continue;
    if (archived) {
      bank.delete(id);
      continue;
    }
    const { level, topic, prompt, options, correct, explanation, source, hint, learnMore } = entry;
    // Use the same property order as the Markdown parser to keep revisions stable for hint-only edits.
    const content = { id, level, topic, prompt, options, correct, interaction: entry.interaction, context: entry.context, explanation, source: { label: source.label, url: source.url } };
    bank.set(id, { ...content, hint, learnMore, revision: questionRevision(content) });
  }
  const sets: QuestionSets = { beginner: [], intermediate: [], expert: [] };
  for (const question of bank.values()) sets[question.level].push(question);
  return sets;
}

export function practiceInterviews(changes: PracticeChange[]) {
  return interviews.map((interview) => {
    const rounds = new Map(interview.rounds.map((round, index) => [interview.id + "/" + (index + 1), round]));
    for (const { id, entry, archived } of changes) {
      if (entry.kind !== "interview") continue;
      const original = rounds.get(id);
      if (archived || entry.roleId !== interview.id) {
        rounds.delete(id);
        continue;
      }
      const { topic, prompt, hint, notes } = entry;
      const rubric = original?.prompt === prompt && original.notes === notes ? original.rubric : [];
      rounds.set(id, { topic, prompt, hint: hint ?? "", notes, rubric });
    }
    return { ...interview, rounds: [...rounds.values()] };
  }).filter(({ rounds }) => rounds.length);
}
