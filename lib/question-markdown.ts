import { encodeChoices, validResponse, type Interaction } from "./quiz-format.ts";
import { topics, type Level, type Question } from "./quiz-schema.ts";

type Entry = { id: string; line: number; lines: string[] };
type QuestionContent = Omit<Question, "revision" | "learnMore" | "hint">;

export function questionRevision(question: QuestionContent): string {
  const text = JSON.stringify(question);
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash = Math.imul(hash ^ text.charCodeAt(index), 16777619);
  }
  return (hash >>> 0).toString(16);
}

/** Parse the editable question format; unfinished drafts are deliberately excluded. */
export function parseQuestionMarkdown(
  text: string,
  level: Level,
  filename = `${level}.md`,
): Question[] {
  const lines = text
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, " "))
    .split("\n");
  const entries: Entry[] = [];
  for (const [index, line] of lines.entries()) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) entries.push({ id: heading[1], line: index + 1, lines: [] });
    else if (entries.length) entries[entries.length - 1].lines.push(line);
  }
  const ids = new Set<string>();
  const published: Question[] = [];
  for (const entry of entries) {
    function fail(message: string): never {
      throw new Error(`${filename}:${entry.line} (${entry.id}): ${message}`);
    }
    if (!new RegExp(`^${level}-[a-z0-9]+(?:-[a-z0-9]+)*$`).test(entry.id))
      fail(`Use a permanent ID such as "${level}-my-question" after ##.`);
    if (ids.has(entry.id))
      fail("Duplicate question ID. Give each question its own ID.");
    ids.add(entry.id);

    const sectionStart = entry.lines.findIndex((line) => /^###\s/.test(line));
    const header =
      sectionStart === -1 ? entry.lines : entry.lines.slice(0, sectionStart);
    const statuses = header.flatMap((line) => {
      const match = /^\s*(?:-\s+)?Status:\s*(.*?)\s*$/i.exec(line);
      return match ? [match[1]] : [];
    });
    if (statuses.length !== 1)
      fail("Include exactly one Status: published or Status: draft field.");
    if (statuses[0] === "draft") continue;
    if (statuses[0] !== "published")
      fail('Status must be "published" or "draft".');

    const metadata = new Map<string, string>();
    const sections = new Map<string, string[]>();
    let section: string | null = null;
    for (const line of entry.lines) {
      if (!line.trim()) {
        if (section) sections.get(section)!.push("");
        continue;
      }
      const heading = /^###\s+(.+?)\s*$/.exec(line);
      if (heading) {
        section = heading[1].toLowerCase();
        if (
          !["question", "hint", "answers", "table", "explanation", "want to learn more"].includes(
            section,
          )
        )
          fail(
            `Unknown section "${heading[1]}". Use Question, Hint, Answers, Table, Explanation, or Want to learn more.`,
          );
        if (sections.has(section))
          fail(`The ${heading[1]} section appears twice.`);
        sections.set(section, []);
      } else if (section) sections.get(section)!.push(line);
      else {
        const field = /^\s*(?:-\s+)?(Status|Topic|Source|Format|Labels|Key|Context):\s*(.*)$/i.exec(line);
        if (!field)
          fail(
            `Unrecognized line: "${line.trim()}". Check the metadata field name.`,
          );
        const name = field[1].toLowerCase();
        if (metadata.has(name)) fail(`The ${field[1]} field appears twice.`);
        metadata.set(name, field[2].trim());
      }
    }
    const status = metadata.get("status");
    if (status !== "published" && status !== "draft")
      fail('Status must be "published" or "draft".');
    if (status === "draft") continue;
    const topic = metadata.get("topic");
    if (!topics.some((item) => item === topic))
      fail(`Topic must be one of: ${topics.join(", ")}.`);
    const prompt = (sections.get("question") ?? []).join("\n").trim();
    const hint = sections.get("hint")?.join("\n").trim();
    const explanation = (sections.get("explanation") ?? []).join("\n").trim();
    const learnMore = sections.get("want to learn more")?.join("\n").trim();
    if (!prompt) fail("Add question text under ### Question.");
    if (!explanation) fail("Add an explanation under ### Explanation.");
    const answers = (sections.get("answers") ?? []).filter((line) =>
      line.trim(),
    );

    const choices = answers.map((line) => {
      const match = /^\s*-\s+\[([ xX])\]\s+(.+?)\s*$/.exec(line);
      if (!match)
        fail(
          'Use "- [ ] Answer text" or "- [x] Correct answer text" for each choice.',
        );
      return { checked: match[1].toLowerCase() === "x", text: match[2].trim() };
    });
    const options = choices.map(choice => choice.text);
    const marked = choices.flatMap((choice, i) => choice.checked ? [i] : []);
    const format = metadata.get("format") ?? "single";
    const context = metadata.get("context");
    let interaction: Interaction | undefined;
    let correct = marked[0];
    if (format !== "data" && sections.has("table")) fail("Tables require data format.");
    if (format !== "match" && metadata.has("labels")) fail("Labels require match format.");
    if (format === "match" || format === "order") {
      if (options.length < 3 || options.length > 5 || marked.length)
        fail("Use 3–5 unmarked answers with a Key.");
      const labels = metadata.get("labels")?.split("|").map(label => label.trim()) ?? [];
      if (format === "match" && (labels.length !== options.length || labels.includes("") || new Set(labels).size !== labels.length))
        fail("Provide a unique label for each match.");
      interaction = format === "match" ? { type: format, labels } : { type: format };
      const key = metadata.get("key") ?? "";
      if (!/^[1-5]( +[1-5])+$/.test(key)) fail("Provide a numbered Key.");
      correct = Number(key.replaceAll(" ", ""));
    } else {
      if (metadata.has("key")) fail("Only match and order use a Key.");
      if (format === "boolean") {
        if (options.join("|") !== "True|False") fail("Use True and False.");
        interaction = { type: format };
      } else if (options.length !== 4) fail("Provide exactly four answer lines under ### Answers.");
      if (format === "multiple") {
        if (marked.length < 2 || marked.length >= options.length) fail("Mark two or three answers.");
        interaction = { type: format, count: marked.length };
        correct = encodeChoices(marked);
      } else if (marked.length !== 1) fail("Mark exactly one correct answer with [x].");
      if (format === "data") {
        const table = (sections.get("table") ?? []).filter(line => line.trim())
          .map(line => line.split("|").map(cell => cell.trim()));
        if (table.length < 2 || table[0].length < 2 || table.some(row => row.length !== table[0].length || row.includes("")))
          fail("Provide a rectangular table with headers and data.");
        interaction = { type: format, table };
      }
      if (!interaction && format !== "single") fail("Unknown question format.");
    }
    if (!validResponse({ options, interaction }, correct)) fail("Key must use each choice once.");
    if (new Set(options.map(option => option.toLowerCase())).size !== options.length)
      fail(options.length === 4 ? "All four answer choices must be different." : "Answer choices must be different.");
    const reference = /^\[([^\]]+)\]\((https?:\/\/\S+)\)$/.exec(
      metadata.get("source") ?? "",
    );
    if (!reference)
      fail(
        "Source must be a Markdown link, such as [Source name](https://example.com/page).",
      );
    try {
      const url = new URL(reference[2]);
      if (!["http:", "https:"].includes(url.protocol))
        fail("Source must use an HTTP or HTTPS URL.");
    } catch {
      fail("Source contains an invalid URL.");
    }
    const question: QuestionContent = {
      id: entry.id,
      level,
      topic: topic as Question["topic"],
      prompt,
      options,
      correct,
      ...(interaction ? { interaction } : {}),
      ...(context ? { context } : {}),
      explanation,
      source: { label: reference[1], url: reference[2] },
    };
    // Editing a hint or supplemental reading preserves saved answers.
    published.push({
      ...question,
      ...(hint ? { hint } : {}),
      ...(learnMore ? { learnMore } : {}),
      revision: questionRevision(question),
    });
  }
  return published;
}

export function validatePublishedBank(
  bank: Question[],
  filename: string,
): void {
  const missingHint = bank.find((question) => !question.hint);
  if (missingHint)
    throw new Error(`${filename} (${missingHint.id}): add a hint under ### Hint before publishing.`);

  const seo = bank.filter((question) =>
    question.topic.startsWith("SEO"),
  ).length;
  const practice = bank.filter((question) => question.topic === "AI in Practice").length;
  if (practice < 30)
    throw new Error(`${filename}: publish at least 30 AI in Practice questions per level.`);
  const geo = bank.length - seo - practice;
  if (seo < 30 || geo < 30)
    throw new Error(
      `${filename}: publish at least 30 SEO and 30 GEO/AEO/AI visibility questions so each quiz can contain 30 unique questions. Found ${seo} SEO and ${geo} GEO.`,
    );
}
