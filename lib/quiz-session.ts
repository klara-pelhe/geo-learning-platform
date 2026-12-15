import { getQuestions, topics, type Level, type QuestionSets, type Topic } from "./quiz";
import { isCompound } from "./quiz-format";

export const QUIZ_LENGTHS = [15, 20, 30] as const;
const PRACTICE_LENGTHS = [3, ...QUIZ_LENGTHS] as const;
export type QuizLength = number;
export const DEFAULT_QUIZ_LENGTH = QUIZ_LENGTHS[0];

export function getQuizLengths(mode: QuizMode, available = 30): readonly QuizLength[] {
  const lengths = mode === "ai-practice" ? PRACTICE_LENGTHS : QUIZ_LENGTHS;
  return available > 0 && available < lengths[0] ? [available] : lengths.filter((length) => length <= available);
}

export function isQuizLength(value: unknown, mode: QuizMode): value is QuizLength {
  return typeof value === "number" && Number.isInteger(value) &&
    getQuizLengths(mode, value).includes(value);
}

export const TIMER_LIMITS = [15, 20, 30] as const;
export const quizModes = [
  {
    id: "seo",
    label: "SEO",
    description: "Content and technical SEO.",
  },
  {
    id: "geo",
    label: "GEO",
    description: "AI answers, discovery, and measurement.",
  },
  {
    id: "mixed",
    label: "Mixed",
    description: "Practice SEO and GEO together.",
  },
  {
    id: "ai-practice",
    label: "AI in Practice",
    description: "Get to know AI models and when to use them.",
  },
] as const;
export type QuizMode = (typeof quizModes)[number]["id"];
export function getModeTopics(mode: QuizMode): Topic[] {
  if (mode === "seo") return topics.filter((topic) => topic.startsWith("SEO"));
  if (mode === "ai-practice") return ["AI in Practice"];
  const discoveryTopics = topics.filter((topic) => topic !== "AI in Practice");
  if (mode === "geo") return discoveryTopics.filter((topic) => !topic.startsWith("SEO"));
  return discoveryTopics;
}
export function getSessionQuestions(session: {
  level: Level;
  questionIds: string[];
}, bank?: QuestionSets) {
  const byId = new Map(
    getQuestions(session.level, bank).map((question) => [question.id, question]),
  );
  return session.questionIds.map((id) => byId.get(id)!);
}
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}
export function chooseQuestionIds(
  level: Level,
  mode: QuizMode,
  seen: Record<string, number>,
  length: QuizLength,
  bank?: QuestionSets,
) {
  const questions = getQuestions(level, bank);
  const groups = shuffle(getModeTopics(mode)).map(topic =>
    shuffle(questions.filter(q => q.topic === topic))
  );
  const chosen: typeof questions = [];
  const counts = new Map<string, number>();
  // Take one per topic each pass. Within a topic prefer unseen questions,
  // aiming for two varied formats and one standard choice per three slots.
  for (let pass = 0; chosen.length < length; pass++) {
    const before = chosen.length;
    for (const group of groups) {
      if (!group.length) continue;
      const fresh = group.filter(q => seen[q.id] === undefined);
      const pool = fresh.length ? fresh : group;
      const varied = pass % 3 !== 2;
      const preferred = pool.filter(q => Boolean(q.interaction) === varied);
      const candidates = preferred.length ? preferred : pool;
      const usage = (q: typeof questions[number]) => counts.get(q.interaction?.type ?? "single") ?? 0;
      const pick = candidates.reduce((best, q) => usage(q) < usage(best) ? q : best);
      counts.set(pick.interaction?.type ?? "single", usage(pick) + 1);
      chosen.push(pick);
      group.splice(group.indexOf(pick), 1);
      if (chosen.length === length) break;
    }
    if (before === chosen.length) break;
  }

  // Shuffle within formats, then interleave. Keep enough free slots to
  // separate the most frequent format when the bank permits it.
  const remaining = shuffle(chosen);
  const round: typeof questions = [];
  while (remaining.length) {
    const last = round.at(-1)?.interaction?.type;
    const different = remaining.filter(q => q.interaction?.type !== last);
    // Show a shuffled hands-on task immediately in SEO when one is available.
    const handsOn = round.length === (mode === "seo" ? 0 : 2) && !round.some(q => isCompound(q.interaction))
      ? remaining.filter(q => isCompound(q.interaction)) : [];
    const pool = handsOn.length ? handsOn : round.length && different.length ? different : remaining;
    const count = (q: typeof questions[number]) => counts.get(q.interaction?.type ?? "single")!;
    const frequent = pool.find(q => count(q) > remaining.length / 2);
    const pick = frequent ?? pool[0];
    counts.set(pick.interaction?.type ?? "single", count(pick) - 1);
    round.push(pick);
    remaining.splice(remaining.indexOf(pick), 1);
  }
  return round.map(q => q.id);
}
