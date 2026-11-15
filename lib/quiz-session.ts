import { getQuestions, topics, type Level, type Topic } from "./quiz";

export const QUIZ_LENGTHS = [15, 20, 30] as const;
export type QuizLength = (typeof QUIZ_LENGTHS)[number];
export const DEFAULT_QUIZ_LENGTH = QUIZ_LENGTHS[0];

export function isQuizLength(value: unknown): value is QuizLength {
  return QUIZ_LENGTHS.some((length) => length === value);
}

export const TIMER_LIMITS = [15, 20, 30] as const;
export const quizModes = [
  {
    id: "seo",
    label: "SEO",
    description: "Content and technical SEO for AI discovery.",
  },
  {
    id: "geo",
    label: "GEO",
    description: "GEO, AEO, and AI visibility measurement.",
  },
  {
    id: "mixed",
    label: "Mixed",
    description: "A balanced mix of all five clusters.",
  },
] as const;
export type QuizMode = (typeof quizModes)[number]["id"];
export function getModeTopics(mode: QuizMode): Topic[] {
  if (mode === "seo") return topics.filter((topic) => topic.startsWith("SEO"));
  if (mode === "geo") return topics.filter((topic) => !topic.startsWith("SEO"));
  return topics;
}
export function getSessionQuestions(session: {
  level: Level;
  questionIds: string[];
}) {
  const bank = new Map(
    getQuestions(session.level).map((question) => [question.id, question]),
  );
  return session.questionIds.map((id) => bank.get(id)!);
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
) {
  const bank = getQuestions(level);
  const groups = shuffle(getModeTopics(mode)).map((topic) => {
    const group = bank.filter((question) => question.topic === topic);
    return [
      ...shuffle(group.filter((question) => seen[question.id] === undefined)),
      ...shuffle(group.filter((question) => seen[question.id] !== undefined)),
    ];
  });
  const chosen: string[] = [];
  // Round-robin keeps the cluster mix balanced while preferring unseen questions.
  for (let index = 0; chosen.length < length; index++) {
    let added = false;
    for (const group of groups) {
      if (group[index] && chosen.length < length) {
        chosen.push(group[index].id);
        added = true;
      }
    }
    if (!added) break;
  }
  return shuffle(chosen);
}
