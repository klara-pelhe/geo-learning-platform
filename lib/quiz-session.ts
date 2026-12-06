import { getQuestions, topics, type Level, type QuestionSets, type Topic } from "./quiz";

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
  const groups = shuffle(getModeTopics(mode)).map((topic) => {
    const group = questions.filter((question) => question.topic === topic);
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
