# Edit the quiz questions

These are real Markdown source files. Open them in a text editor, edit the text, and save:

- [Beginner](beginner.md)
- [Intermediate](intermediate.md)
- [Expert](expert.md)

There are 200 published questions per level, including 100 in AI in Practice. The extra 50 per level are kept in [archive](archive/). The app imports the three active Markdown files directly; no TypeScript content file or generated copy needs editing.

## Change an existing question

Find its `##` heading. Edit the text under `### Question`, `### Answers`, or `### Explanation`. Keep its ID unchanged if it is still the same question.

By default, use four answer choices with one marked `[x]` and the other three marked `[ ]`. The app shuffles choices per session. Refer to an option by its content instead of its position.

Use optional `- Context:` metadata for a short scenario. For another format, add a `- Format:` line before the question.

| Format | Answer rules |
| --- | --- |
| `boolean` | Use True then False, marking one correct. |
| `multiple` | Mark two or three of four choices. The instructions show the required count. |
| `order` | Provide 3–5 unmarked choices. Set `- Key: 2 3 1` for the correct sequence of one-based option numbers. |
| `match` | Use the same key format as ordering. Add `- Labels: First term \| Second term \| Third term` with one term per choice. Key numbers map each term to its definition in label order. |
| `data` | Use four choices with one correct. Add a `### Table` section with pipe-separated cells, headers first, and no Markdown divider row. |

When moving a choice in a matching or ordering question, update its key too. The key must use each number once.

Sources are normal Markdown links. You can edit both the label and URL or use a new source without changing code.

Each published question needs an approved clue under `### Hint`. Learners can select **Show hint** before checking their answer. Editing a hint preserves saved quiz progress.

To add a longer explanation after a submitted answer, add an optional `### Want to learn more` section after `### Explanation`. Write four or five short sentences. Use inline Markdown links such as `[AI Dictionary](https://klarapelhe.rs/en/ai-dictionary)` when they fit the explanation. Edits to this section preserve saved quiz answers.

## Add or draft a question

Copy this block into the matching level file. Use a unique ID beginning with `beginner-`, `intermediate-`, or `expert-` to match that file.

```md
## beginner-my-new-question

- Status: draft
- Topic: GEO
- Source: [Google: AI features](https://developers.google.com/search/docs/appearance/ai-features)

### Question

Does meeting Google's requirements guarantee a citation in an AI answer?

### Hint

[Add the approved hint here.]

### Answers

- [x] No, Google still chooses which sources to use
- [ ] Yes, every page that meets the rules gets cited
- [ ] Yes, if you publish every day
- [ ] Yes, if the page has a long title

### Explanation

Meeting the requirements lets a page be considered. It does not guarantee selection for a particular answer.
```

Leave `Status: draft` while writing. Drafts can be incomplete and may contain rough notes; they never appear in quizzes. Change it to `Status: published` after completing the required fields. Published questions are validated automatically.

Choose one of these exact topics:

- `SEO · Content`
- `SEO · Technical`
- `AEO`
- `GEO`
- `AI visibility`
- `AI in Practice`

SEO quizzes draw from the first two topics. GEO quizzes draw from AEO, GEO, and AI visibility. Mixed quizzes combine those five topics. AI in Practice draws from its own model questions. All four modes offer 15, 20, or 30 unique questions. AI in Practice also offers a 3-question round, with timer options of 15, 20, or 30 seconds per answer.

To use an archived question, move its whole `##` block into the active file for that level and set its status to published. Archive files themselves are never loaded into quizzes.

## Check your changes

Run this from the project folder:

```sh
npm run questions:check
```

It checks IDs, topics, four different choices, exactly one correct answer, explanations, source URLs, and enough published questions for 30-question quizzes. An error names the file, line, and question to fix. Each level needs at least 30 published questions in each of the SEO, GEO (including AEO and AI visibility), and AI in Practice pools.

## See changes in the preview

With `npm run dev` running, saving an active Markdown file updates the local preview through Next.js. Refresh the browser if needed. New production deployments require a new build.

The preview shows an error if a published question has invalid formatting. Fix the named question and save again. Use draft status when you want to save unfinished work without affecting the quiz.

Saved quiz progress uses stable question IDs and content revisions. If an edited, removed, or unpublished question belongs to a saved quiz, that level returns to setup. Coverage for unchanged questions and progress in other levels are kept. Revising a question clears its old graded answer so an earlier choice is not treated as an answer to different wording or choices.
