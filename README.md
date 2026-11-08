# Happy Chameleon

Working name for the platform.

A beginner learning space for SEO, GEO, and AI visibility, built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui (Base UI).

## Local development

```sh
npm install
npm run dev
```

Open http://localhost:3000. No environment variables or external services are needed.

## What’s included

- 25 beginner questions, each with four choices and one correct answer, including 10 technical SEO questions.
- Explanations and links to official Google Search documentation.
- Four chapters: SEO basics, GEO & AI, content & trust, and technical SEO.
- Per-topic scoring, answer review, and quiz restart.
- Optional timed mode with 10, 15, or 20 seconds per answer (15 by default), or an untimed quiz. Choose a pace before answering; restart to change it. Start the first timed question when ready; after that, Next question opens the next question and starts its timer immediately. Answers lock when time expires, and explanations stay available without a time limit. Active deadlines survive reloads and navigation; timeouts count as incorrect answers and appear in review. Older saved timer settings round up to the next available duration without losing answers or changing an active deadline.
- A searchable glossary and a progress view.
- Responsive layout and keyboard-accessible shadcn components.
- Versioned browser-local progress with validation and an in-memory fallback when storage is unavailable.

Progress is local to the browser, without accounts or backend storage. Future levels are visibly marked as coming soon.

## Extending the quiz

Question content, glossary entries, and source URLs live in `lib/quiz.ts`. Each question has a stable ID, topic, four answer choices, a zero-based correct-answer index, and an explanation. If the question set changes, update the versioned storage key and validation in `lib/progress.ts` to avoid mixing old attempts with new content. The first three chapters contain five questions each; technical SEO contains ten. Chapter counts and progress are derived from question topics in `components/learning-platform.tsx`. The expanded quiz uses storage version 2; version 1 attempts start fresh.

## Checks

```sh
npm run lint
npm run build
npx playwright install chromium
npx playwright test
```

Browser tests expect the dev server at http://localhost:3000. They cover completion and scoring, incorrect-answer feedback, persisted answers, review, reset confirmation, glossary filtering, keyboard interaction, invalid saved state, and mobile overflow.
Timer tests also cover expiration, early submissions, persisted deadlines, timed results and review, and returning to untimed mode.
