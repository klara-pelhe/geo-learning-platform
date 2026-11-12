export const levels = [
  {
    id: "beginner",
    label: "Beginner",
    title: "The foundations",
    description: "Build your vocabulary and understand how AI discovery works.",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    title: "Put it into practice",
    description: "Apply what you know to content, crawling, and measurement.",
  },
  {
    id: "expert",
    label: "Expert",
    title: "Think strategically",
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
] as const;
export type Topic = (typeof clusters)[number]["id"];
export const topics: Topic[] = clusters.map((cluster) => cluster.id);
export type Question = {
  id: string;
  level: Level;
  topic: Topic;
  prompt: string;
  options: [string, string, string, string];
  correct: number;
  explanation: string;
  learnMore?: string;
  source: { label: string; url: string };
  revision: string;
};
