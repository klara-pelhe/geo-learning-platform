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

The review bank contains 600 questions, with 200 each for Beginner, Intermediate, and Expert. Every level has 20 questions in each of five clusters: SEO content, technical SEO, AEO, GEO, and AI visibility measurement. Each level also includes 100 AI in Practice questions about models and how to use them. An additional 50 questions per level are archived as drafts in `content/questions/archive/`.

The app reads real, editable Markdown source files: [Beginner](content/questions/beginner.md), [Intermediate](content/questions/intermediate.md), and [Expert](content/questions/expert.md). Open a file in a text editor, make your changes, and save. See the [editing guide](content/questions/README.md) for a copyable template, draft status, source links, and validation. No TypeScript or generated content copy needs editing.

A quiz in any focus can contain **15, 20, or 30 questions** at any level. Setup defaults to 15 questions and remembers the last length used at each level. Choose a focus to set the question pool.

| Focus | Pool per level | Longest quiz             |
| ----- | -------------- | ---------------------------------------------- |
| SEO   | 40 questions   | 15 content and 15 technical SEO questions      |
| GEO   | 60 questions   | 10 AEO, 10 GEO, and 10 AI visibility questions |
| Mixed | 100 questions  | 6 questions from each of the five clusters     |
| AI in Practice | 100 questions | 30 model questions at the selected level |

Selection is shuffled and balanced across available clusters. Selection aims for two other formats per standard single-choice question within each topic. Repeated rounds may have more standard choices as the unseen pool shrinks. Each SEO level has 28 varied questions and 12 standard single-choice questions. SEO starts with matching, ordering or multiple select when available in the round. Other modes show one of these tasks in the first three questions when available. Within each cluster, reviewed questions fill slots after unseen questions run out. AI in Practice also offers a 3-question round. SEO, GEO, and AI in Practice must each retain at least 30 published questions to support the longest quiz. Counts and coverage come from the Markdown, so publishing or drafting questions needs no UI code changes. Session IDs and selected question IDs are persisted, so reloading keeps the same question order.

Beginner questions build vocabulary and foundations; intermediate questions apply practical diagnosis; expert questions cover evidence quality, complex controls, strategic tradeoffs, and experiment interpretation. With the current bank, a fresh 15-question Mixed quiz includes five standard single-choice questions and ten questions in other formats. Single choice, true or false, multiple select, matching, ordering and data interpretation all award one point for a fully correct response. Answer choices shuffle per attempt, except True and False. Tables, multiple select, matching and ordering get twice the selected time. Each question includes an explanation and a reference link. Google documentation supplies technical references; NIST and scikit-learn supply measurement references. Platform requirements are distinguished from proposed practices, and inclusion in AI answers is never guaranteed.

## Learning experience

- Choose a level, a focus (SEO, GEO, Mixed, or AI in Practice), and a quiz length.
- Each level keeps its own active quiz, cursor, answers, length, and timer preference.
- After finishing an SEO, GEO, or Mixed quiz, select **Play bonus case** to make five untimed decisions. Each locked choice earns 0–2 points. Expand its feedback beside the next clue or review all five decisions at the end. The case saves your place and scores separately from the quiz.
- In **Interview simulations**, select **Check my response** for feedback as you practice. The debrief compares each answer with its suggested response and totals the points. The estimate uses local phrase matching against three key ideas per question, so alternative wording can affect the score.
- View the current quiz score and review its answers when complete. Per-topic results include only topics in that quiz.
- Start another quiz through confirmation. This replaces the active quiz and its review; bank coverage and other levels remain saved.
- Track unique questions explored across the full published bank. Latest answers determine the bank's per-topic correct counts.
- Choose an untimed quiz or 15, 20, or 30 seconds per answer in quiz setup. Starting the quiz starts the first timer; clicking Next question starts the next unanswered question immediately, without a readiness prompt; explanations have no time limit. Active deadlines survive reloads and glossary navigation. Level and quiz changes are blocked while a question is running. Timeouts count as incorrect and appear in review.
- Search a glossary covering major terms used in the published quiz questions, answers, and explanations, use light or dark mode, and navigate with keyboard controls on responsive layouts.

Practice progress is local to the browser without accounts or backend storage. Version 4 uses `signal:quiz:v4`. Existing version 3 answers migrate to bank coverage using the original 100 questions' stable IDs; the old oversized attempt is replaced by quiz setup. Invalid sessions recover to setup while valid coverage and other levels survive. In-memory fallback supports the current session when storage writes are blocked.

### Candidate assessments

The public **Become a mentor** link opens the mentor application. After the super admin approves an application, the mentor can use their regular profile to select published questions, submit new questions for review, and invite candidates. Candidates open the personal link, verify the invited email with a one-time code, and start without creating a profile. An unused link expires after seven days. Candidates can reopen the original link to resume or see their submission confirmation. Results show the verified email and the candidate name if the mentor supplied one. The quiz is graded on the server. Mentors can review submissions for their own assessments.

1. Run the [assessment migrations](supabase/migrations) in order. Apply the [editable assessment migration](supabase/migrations/202612100001_editable_assessments.sql) before deploying the updated app. It copies each existing assessment’s title and questions to its invitations so later edits preserve what candidates received.
2. Set the server-side variables in [the environment example](.env.example). Set `ASSESSMENT_ADMIN_EMAIL` to the email of the platform owner's existing verified Supabase Auth account. Only the configured owner can sign in with Google at `/admin`. Set `ASSESSMENT_APP_URL` to the public origin. For a separate admin hostname, attach it to the hosting project and set `ASSESSMENT_ADMIN_URL` to its origin. The admin dashboard uses `/admin` on that hostname.
3. In Supabase Auth, set the Site URL to the public app origin and allow that origin's `/assessments/auth/callback` redirect for existing public sign-in links. Set up custom SMTP with the Resend SMTP credentials. In both **Confirm sign up** and **Magic link**, include the one-time code using `{{ .Token }}` and remove the single-use confirmation link. Supabase Auth verifies the candidate's email. The app records the verification against the invitation and has no candidate profile form.
4. Before releasing Google admin sign-in, [enable Google in Supabase Auth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google) with a Google web OAuth client. Add the admin origin’s `/admin/auth/callback` to the Supabase Auth redirect allowlist. Use the Supabase callback URL as the authorized redirect URI in Google Cloud.
5. Set `RESEND_API_KEY` and `ASSESSMENT_EMAIL_FROM` for app notifications. When delivery fails, a pending message stays available for retry in the admin or mentor dashboard. Candidate invitation links are also available to copy and share.

For a pilot, open `/admin` as the configured owner, approve a test mentor, and submit an assessment with a test candidate address. Use an encrypted, access-controlled location for database exports that may contain candidate responses.

The super admin dashboard shows pending reviews, recent submissions, published question coverage, and activity from mentor-created assessments, candidate invitations, and question proposals. Use the **Mentors** directory to see a mentor’s latest action and open their activity timeline. Start an assessment title with `[Test]` to send its submissions to the **Test** tab and exclude them from live submission counts.

In **Mentor dashboard → Saved assessments**, use **Edit** to update an assessment’s title and question selection. Each assessment can contain up to 30 questions. New invitations use the latest saved selection, and existing invitations keep the version the candidate received. Use **Request new questions** in the assessment builder to send up to 10 requests per assessment when you save.

In **Admin dashboard → Manage questions**, add, edit, remove, or restore quiz and interview questions. Review mentor requests in **Admin dashboard → Mentor proposals**. Use **Complete question** to supply the answers and publish an approved request. Question bank changes appear in practice and the mentor picker on refresh.

Content revisions prevent old practice choices being graded against edited answers. A quiz containing an edited, removed, or unpublished question returns to setup. Coverage for unchanged questions remains. A change to the baseline Markdown files requires a production rebuild.

## Extending the quiz

- `content/questions/beginner.md`, `intermediate.md`, and `expert.md` supply the regular question banks. Mark unfinished questions as drafts; they can be incomplete and do not appear in quizzes.
- `content/questions/archive/*.md` preserves 50 extra drafts per level.
- `lib/bonus-cases.ts` defines the optional scenario for each level.
- `lib/question-markdown.ts` parses and validates the editable format and creates content revisions.
- `lib/quiz-schema.ts` defines levels, clusters, and types.
- `lib/quiz.ts` imports the Markdown files as text through Turbopack.
- `lib/quiz-session.ts` defines the focus and length choices, balanced selection, and ID resolution.
- `lib/glossary.ts` contains glossary entries.
- `lib/progress.ts` validates and persists sessions, bank coverage, level selection, and timer actions. Selected questions and cumulative coverage use stable question IDs.
- `scripts/check-questions.mts` validates content from the command line.

## Scheduled database activity

Vercel Cron requests the production homepage daily during the 20:00 UTC hour. With Supabase configured, the page reads the question bank on each request. It works even when there are no question overrides. If the homepage becomes static or stops loading the bank, update the cron target too. Check runs in Vercel under Cron Jobs and runtime logs. This schedule does not send failure notifications or guarantee that Supabase will keep a free project active.

## Checks

```sh
npm run questions:check
npm run lint
npm run build
npx playwright install chromium
npx playwright test --workers=2
```

Browser tests expect the dev server at http://localhost:3000. Desktop and mobile checks cover bank counts and unique questions, all quiz lengths and focus isolation, coverage before repeats, full quiz completion, review, persistence, independent levels, version 3 migration, invalid sessions, blocked storage, the three timer choices, automatic question starts, persisted deadlines and expiration, glossary search, keyboard controls, themes, and viewport overflow.
