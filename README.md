# Happy Chameleon

An interactive learning platform for SEO, AEO, GEO, and AI visibility, built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui (Base UI).

## Local development

Requires Node.js 22.18 or newer.

```sh
npm install
npm run dev
```

Open http://localhost:3000. No environment variables or external services are needed.

## Curriculum and quizzes

The review bank contains 300 questions: 100 each for Beginner, Intermediate, and Expert. Every level has 20 questions in each of five clusters: SEO content, technical SEO, AEO, GEO, and AI visibility measurement. All topics connect to GEO or AI discovery. An additional 50 questions per level are preserved as drafts in `content/questions/archive/`.

The app reads real, editable Markdown source files: [Beginner](content/questions/beginner.md), [Intermediate](content/questions/intermediate.md), and [Expert](content/questions/expert.md). Open a file in a text editor, make your changes, and save. See the [editing guide](content/questions/README.md) for a copyable template, draft status, source links, and validation. No TypeScript or generated content copy needs editing.

A quiz always contains exactly **30 questions**. There is no quiz-length selector. Choose only the focus:

| Focus | Pool per level | Composition of a quiz                          |
| ----- | -------------- | ---------------------------------------------- |
| SEO   | 40 questions   | 15 content and 15 technical SEO questions      |
| GEO   | 60 questions   | 10 AEO, 10 GEO, and 10 AI visibility questions |
| Mixed | 100 questions  | 6 questions from each of the five clusters     |

Selection is randomized, balanced across available clusters, and prioritizes unanswered questions. If fewer than 30 unseen questions remain, reviewed questions fill the rest of the quiz. Every focus must retain at least 30 published questions. Counts and coverage come from the Markdown, so publishing or drafting questions needs no UI code changes. Session IDs and selected question IDs are persisted, so reloading keeps the same question order.

Beginner questions build vocabulary and foundations; intermediate questions apply practical diagnosis; expert questions cover evidence quality, complex controls, strategic tradeoffs, and experiment interpretation. Each question has four options, one correct answer, an explanation, and a reference link. Google documentation supplies technical references; NIST and scikit-learn supply measurement references. Platform requirements are distinguished from proposed practices, and inclusion in AI answers is never guaranteed.

## Learning experience

- Choose a level, choose SEO/GEO/Mixed, and start a 30-question quiz.
- Keep an independent active quiz, cursor, answers, and timer preference per level.
- View the current quiz score and review its 30 answers when complete. Per-topic results include only topics in that quiz.
- Start another quiz through confirmation. This replaces the active quiz and its review; bank coverage and other levels remain saved.
- Track unique questions explored across the full published bank. Latest answers determine the bank's per-topic correct counts.
- Choose an untimed quiz or 15, 20, or 30 seconds per answer in quiz setup. Starting the quiz starts the first timer; clicking Next question starts the next unanswered question immediately, without a readiness prompt; explanations have no time limit. Active deadlines survive reloads and glossary navigation. Level and quiz changes are blocked while a question is running. Timeouts count as incorrect and appear in review.
- Search a glossary covering major terms used in the published quiz questions, answers, and explanations, use light or dark mode, and navigate with keyboard controls on responsive layouts.

Progress is local to the browser without accounts or backend storage. Version 4 uses `signal:quiz:v4`. Existing version 3 answers migrate to bank coverage using the original 100 questions' stable IDs; the old oversized attempt is replaced by quiz setup. Invalid sessions recover to setup while valid coverage and other levels survive. In-memory fallback supports the current session when storage writes are blocked.

Content revisions prevent old choices being graded against edited answers. A quiz containing an edited, removed, or unpublished question returns to setup; coverage for unchanged questions remains. Sessions that referenced the archived questions also recover to setup. The dev preview updates when an active Markdown file is saved; production content changes require rebuilding.

## Extending the quiz

- `content/questions/beginner.md`, `intermediate.md`, and `expert.md` are the only active question sources. Mark unfinished questions as drafts; they can be incomplete and do not appear in quizzes.
- `content/questions/archive/*.md` preserves 50 extra drafts per level, excluded from the app.
- `lib/question-markdown.ts` parses and validates the editable format and creates content revisions.
- `lib/quiz-schema.ts` defines levels, clusters, and types.
- `lib/quiz.ts` imports the Markdown files as text through Turbopack.
- `lib/quiz-session.ts` defines the three focus choices, fixed length, balanced selection, and ID resolution.
- `lib/glossary.ts` contains glossary entries.
- `lib/progress.ts` validates and persists sessions, bank coverage, level selection, and timer actions. Selected questions and cumulative coverage use stable question IDs.
- `scripts/check-questions.mts` validates content from the command line.

## Checks

```sh
npm run questions:check
npm run lint
npm run build
npx playwright install chromium
npx playwright test --workers=2
```

Browser tests expect the dev server at http://localhost:3000. Desktop and mobile checks cover bank counts and unique questions, fixed-length sampling and focus isolation, coverage before repeats, full 30-question completion, review, persistence, independent levels, version 3 migration, invalid sessions, blocked storage, the three timer choices, automatic question starts, persisted deadlines and expiration, glossary search, keyboard controls, themes, and viewport overflow.
