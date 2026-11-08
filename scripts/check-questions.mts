import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  parseQuestionMarkdown,
  validatePublishedBank,
} from "../lib/question-markdown.ts";
import { levels, topics } from "../lib/quiz-schema.ts";

let total = 0;
try {
  for (const level of levels) {
    const filename = `content/questions/${level.id}.md`;
    const bank = parseQuestionMarkdown(
      readFileSync(resolve(filename), "utf8"),
      level.id,
      filename,
    );
    validatePublishedBank(bank, filename);
    // Archived entries are still checked for valid statuses and duplicate IDs.
    const archive = `content/questions/archive/${level.id}.md`;
    parseQuestionMarkdown(
      readFileSync(resolve(archive), "utf8"),
      level.id,
      archive,
    );
    total += bank.length;
    console.log(
      `${level.label}: ${bank.length} published (${topics.map((topic) => `${topic}: ${bank.filter((question) => question.topic === topic).length}`).join(", ")})`,
    );
  }
  console.log(
    `\n${total} published questions validated. Drafts and archive files are excluded from quizzes.`,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
