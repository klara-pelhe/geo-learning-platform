# Signal

A beginner learning space for SEO, GEO, and AI visibility, built with Next.js App Router, TypeScript, Tailwind CSS, and shadcn/ui (Base UI).

## Local development

```sh
npm install
npm run dev
```

Open http://localhost:3000. No environment variables or external services are needed.

## What’s included

- 15 beginner questions, each with four choices and one correct answer.
- Explanations and links to official Google Search documentation.
- Three chapters: SEO basics, GEO & AI, and content & trust.
- Per-topic scoring, answer review, and quiz restart.
- A searchable glossary and a progress view.
- Responsive layout and keyboard-accessible shadcn components.
- Versioned browser-local progress with validation and an in-memory fallback when storage is unavailable.

Progress is local to the browser, without accounts or backend storage. Future levels are visibly marked as coming soon.

## Extending the quiz

Question content, glossary entries, and source URLs live in `lib/quiz.ts`. Each question has a stable ID, topic, four answer choices, a zero-based correct-answer index, and an explanation. If the question set changes, update the versioned storage key and validation in `lib/progress.ts` to avoid mixing old attempts with new content. Current chapters contain five questions each; chapter grouping is in `components/learning-platform.tsx`.

## Checks

```sh
npm run lint
npm run build
npx playwright install chromium
npx playwright test
```

Browser tests expect the dev server at http://localhost:3000. They cover completion and scoring, incorrect-answer feedback, persisted answers, review, reset confirmation, glossary filtering, keyboard interaction, invalid saved state, and mobile overflow.
