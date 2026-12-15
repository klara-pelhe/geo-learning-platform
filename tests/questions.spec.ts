import { answerText, displayOrder, validResponse } from "../lib/quiz-format";
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  parseQuestionMarkdown,
  validatePublishedBank,
} from "../lib/question-markdown";
import { getQuestions, levels } from "../lib/quiz";

const example = `## beginner-edit-test

- Status: published
- Topic: GEO
- Source: [My reference](https://example.com/research)

### Question

Does a citation guarantee a sale?

### Answers

- [x] No, exposure and purchases are different events
- [ ] Yes, every citation creates a sale
- [ ] Yes, if the answer is long
- [ ] Yes, if the brand is named twice

### Explanation

A source link shows exposure. It does not show that a reader bought the product.
`;

test("the active Markdown files supply 200 questions each and the archive keeps all extra drafts", () => {
  for (const level of levels) {
    const text = readFileSync(`content/questions/${level.id}.md`, "utf8");
    const bank = parseQuestionMarkdown(text, level.id);
    expect(bank).toEqual(getQuestions(level.id));
    expect(bank).toHaveLength(200);
    const archive = readFileSync(
      `content/questions/archive/${level.id}.md`,
      "utf8",
    );
    expect(parseQuestionMarkdown(archive, level.id)).toHaveLength(0);
    expect(
      parseQuestionMarkdown(
        archive.replaceAll("Status: draft", "Status: published"),
        level.id,
      ),
    ).toHaveLength(50);
    expect(archive.match(/^## /gm)).toHaveLength(50);
  }
});

test("editing Markdown changes the text, checked answer, explanation, and source without TypeScript edits", () => {
  const first = parseQuestionMarkdown(example, "beginner")[0];
  const edited = example
    .replace(
      "Does a citation guarantee a sale?",
      "Can AI exposure happen without a purchase?",
    )
    .replace(
      "- [x] No, exposure and purchases are different events",
      "- [ ] No, they always happen together",
    )
    .replace(
      "- [ ] Yes, every citation creates a sale",
      "- [x] Yes, an answer can be seen without a purchase",
    )
    .replace("https://example.com/research", "https://example.org/new-source")
    .replace(
      "A source link shows exposure.",
      "Visibility and sales measure different actions.",
    );
  const next = parseQuestionMarkdown(edited, "beginner")[0];
  expect(next.id).toBe(first.id);
  expect(next.prompt).toBe("Can AI exposure happen without a purchase?");
  expect(next.correct).toBe(1);
  expect(next.options[1]).toContain("without a purchase");
  expect(next.explanation).toContain("different actions");
  expect(next.source.url).toBe("https://example.org/new-source");
  expect(next.revision).not.toBe(first.revision);
});

test("an unfinished draft is excluded and publishing a completed copy adds a question", () => {
  const draft =
    "\n## beginner-rough-notes\n\n- Status: draft\n\nWrite a better question here.\n### Ideas\nMaybe ask about measuring visits.\n";
  expect(parseQuestionMarkdown(example + draft, "beginner")).toHaveLength(1);
  const added = example
    .replaceAll("beginner-edit-test", "beginner-new-question")
    .replace(
      "Does a citation guarantee a sale?",
      "What does an AI source link show?",
    );
  expect(
    parseQuestionMarkdown(example + added, "beginner").map(
      (question) => question.id,
    ),
  ).toEqual(["beginner-edit-test", "beginner-new-question"]);
});

test("Windows line endings, comments, and optional metadata bullets preserve meaning", () => {
  const first = parseQuestionMarkdown(example, "beginner")[0];
  const formatted =
    "\uFEFF<!-- Author notes\nnot quiz content -->\n" +
    example
      .replace(/^- (Status|Topic|Source):/gm, "$1:")
      .replace(/\n/g, "\r\n");
  expect(parseQuestionMarkdown(formatted, "beginner")[0]).toEqual(first);
});

const invalid = [
  ["duplicate ID", example + example, /Duplicate question ID/],
  [
    "wrong level",
    example.replace("beginner-edit-test", "expert-edit-test"),
    /permanent ID/,
  ],
  [
    "missing status",
    example.replace("- Status: published", ""),
    /exactly one Status/,
  ],
  [
    "unknown status",
    example.replace("Status: published", "Status: ready"),
    /published.*draft/,
  ],
  [
    "unknown topic",
    example.replace("Topic: GEO", "Topic: unrelated"),
    /Topic must be one of/,
  ],
  [
    "three answers",
    example.replace("- [ ] Yes, if the answer is long\n", ""),
    /exactly four answer/,
  ],
  [
    "two correct answers",
    example.replace("- [ ] Yes, every citation", "- [x] Yes, every citation"),
    /exactly one correct/,
  ],
  ["no correct answer", example.replace("[x]", "[ ]"), /exactly one correct/],
  [
    "duplicate options",
    example.replace(
      "Yes, if the answer is long",
      "Yes, if the brand is named twice",
    ),
    /choices must be different/,
  ],
  [
    "missing question",
    example.replace("Does a citation guarantee a sale?", ""),
    /Add question text/,
  ],
  [
    "missing explanation",
    example.replace(
      "A source link shows exposure. It does not show that a reader bought the product.",
      "",
    ),
    /Add an explanation/,
  ],
  [
    "bad URL",
    example.replace("https://example.com/research", "javascript:alert(1)"),
    /Source must be a Markdown link/,
  ],
] as const;

for (const [name, markdown, message] of invalid) {
  test(`validation identifies ${name} with a file and question location`, () => {
    expect(() =>
      parseQuestionMarkdown(
        markdown,
        "beginner",
        "content/questions/beginner.md",
      ),
    ).toThrow(message);
    expect(() =>
      parseQuestionMarkdown(
        markdown,
        "beginner",
        "content/questions/beginner.md",
      ),
    ).toThrow(/content\/questions\/beginner\.md:\d+ \(/);
  });
}

test("a focus must have 30 published questions to support a complete quiz", () => {
  const bank = getQuestions("beginner");
  expect(() => validatePublishedBank(bank, "beginner.md")).not.toThrow();
  expect(() =>
    validatePublishedBank(
      bank.filter((question) => question.topic !== "SEO · Technical"),
      "beginner.md",
    ),
  ).toThrow(/at least 30 SEO/);
});

test("compound answers require complete, distinct choices and preserve order", () => {
  const beginner = getQuestions("beginner");
  const match = beginner.find(q => q.id === "beginner-canonical")!;
  const multi = beginner.find(q => q.id === "beginner-evidence")!;
  const order = beginner.find(q => q.id === "beginner-generation")!;
  expect(answerText(match, match.correct)).toBe("Canonical - Identifies the preferred URL / Robots.txt - Controls crawling / Noindex - Prevents indexing");
  expect(answerText(multi, multi.correct)).toBe("The original study / The publication date");
  expect(answerText(order, order.correct)).toBe("1. Receive a question. / 2. Retrieve relevant information. / 3. Generate an answer.");
  for (const invalid of [0, 12, 113, 234, 1234, -1, NaN]) expect(validResponse(order, invalid)).toBe(false);
  for (const invalid of [1, 22, 32, 35, 234]) expect(validResponse(multi, invalid)).toBe(false);
  expect(validResponse(match, 123)).toBe(true);
  expect(match.correct).not.toBe(123);
  expect(displayOrder(match, "attempt")).toEqual(displayOrder(match, "attempt"));
  expect(displayOrder(match, "attempt").sort()).toEqual([0, 1, 2]);
});

test("invalid formatting cannot silently change the answer key", () => {
  const text = readFileSync("content/questions/beginner.md", "utf8");
  for (const invalid of ["1 1 3", "1 2", "0 2 3", "3 1 4"]) {
    expect(() => parseQuestionMarkdown(text.replace("Key: 3 1 2", "Key: " + invalid), "beginner")).toThrow(/Key/);
  }
  expect(() => parseQuestionMarkdown(example.replace("- Topic:", "- Format: data\n- Topic:"), "beginner")).toThrow(/table/);
});
