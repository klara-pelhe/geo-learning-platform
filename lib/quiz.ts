import beginnerText from "../content/questions/beginner.md";
import intermediateText from "../content/questions/intermediate.md";
import expertText from "../content/questions/expert.md";
import {
  parseQuestionMarkdown,
  validatePublishedBank,
} from "./question-markdown";
import type { Level, Question } from "./quiz-schema";
export * from "./quiz-schema";
export { glossary } from "./glossary";

const files = {
  beginner: beginnerText,
  intermediate: intermediateText,
  expert: expertText,
};
export type QuestionSets = Record<Level, Question[]>;

export const defaultQuestionSets = Object.fromEntries(
  Object.entries(files).map(([level, text]) => {
    const filename = `content/questions/${level}.md`;
    const bank = parseQuestionMarkdown(text, level as Level, filename);
    validatePublishedBank(bank, filename);
    return [level, bank];
  }),
) as QuestionSets;

export const questions = Object.values(defaultQuestionSets).flat();
export function getQuestions(level: Level, questionSets: QuestionSets = defaultQuestionSets) {
  return questionSets[level];
}
