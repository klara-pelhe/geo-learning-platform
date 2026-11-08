import beginnerText from "../content/questions/beginner.md";
import intermediateText from "../content/questions/intermediate.md";
import expertText from "../content/questions/expert.md";
import {
  parseQuestionMarkdown,
  validatePublishedBank,
} from "./question-markdown";
import type { Level } from "./quiz-schema";
export * from "./quiz-schema";
export { glossary } from "./glossary";

const files = {
  beginner: beginnerText,
  intermediate: intermediateText,
  expert: expertText,
};
const questionSets = Object.fromEntries(
  Object.entries(files).map(([level, text]) => {
    const filename = `content/questions/${level}.md`;
    const bank = parseQuestionMarkdown(text, level as Level, filename);
    validatePublishedBank(bank, filename);
    return [level, bank];
  }),
) as Record<Level, ReturnType<typeof parseQuestionMarkdown>>;

export const questions = Object.values(questionSets).flat();
export function getQuestions(level: Level) {
  return questionSets[level];
}
