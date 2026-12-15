import type { QuizItem } from "./quiz-format";

export const levels = [
  {
    id: "beginner",
    label: "Beginner",
    title: "The foundations",
    practiceDescription: "Recognize model names and learn what a frontier model is.",
    description: "Build your vocabulary and understand how AI discovery works.",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    title: "Put it into practice",
    practiceDescription: "Match an AI feature to an everyday task.",
    description: "Apply what you know to content, crawling, and measurement.",
  },
  {
    id: "expert",
    label: "Expert",
    title: "Think strategically",
    practiceDescription: "Compare models and decide when to use each one.",
    description:
      "Diagnose complex problems and evaluate evidence and tradeoffs.",
  },
] as const;
export type Level = (typeof levels)[number]["id"];
export const clusters = [
  {
    id: "SEO · Content",
    group: "SEO",
    label: "Content",
    description: "Useful, credible content for AI discovery",
  },
  {
    id: "SEO · Technical",
    group: "SEO",
    label: "Technical",
    description: "Access and indexing for search-backed AI",
  },
  {
    id: "AEO",
    group: "AEO",
    label: "Answer optimization",
    description: "Clear answers with context and evidence",
  },
  {
    id: "GEO",
    group: "GEO",
    label: "Generative discovery",
    description: "Sources, entities, and AI search strategy",
  },
  {
    id: "AI visibility",
    group: "AI visibility",
    label: "Measurement",
    description: "Measure mentions, citations, and outcomes",
  },
  {
    id: "AI in Practice",
    group: "AI in Practice",
    label: "AI models",
    description: "Recognize AI models and choose one for a task",
  },
] as const;
export type Topic = (typeof clusters)[number]["id"];
export const topics: Topic[] = clusters.map((cluster) => cluster.id);
export type Question = QuizItem & {
  id: string;
  level: Level;
  topic: Topic;
  prompt: string;
  hint?: string;
  correct: number;
  explanation: string;
  learnMore?: string;
  source: { label: string; url: string };
  revision: string;
};
