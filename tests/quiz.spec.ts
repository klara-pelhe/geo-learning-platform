import { choose } from "./answer";
import { validResponse, answerText, extraTime, isCompound } from "../lib/quiz-format";
import { expect, test, type Page } from "@playwright/test";
import { bonusCases } from "../lib/bonus-cases";
import {
  getQuestions,
  glossary,
  levels,
  questions,
  topics,
  type Level,
} from "../lib/quiz";
import {
  chooseQuestionIds,
  getModeTopics,
  getQuizLengths,
  getSessionQuestions,
  QUIZ_LENGTHS,
  quizModes,
  type QuizLength,
  type QuizMode,
} from "../lib/quiz-session";

const storageKey = "signal:quiz:v4";
function attempt(level: Level, mode: QuizMode = "mixed", overrides = {}) {
  const ids = chooseQuestionIds(level, mode, {}, 30);
  return {
    version: 4,
    level,
    mode,
    sessionId: `test-${level}-${mode}`,
    questionIds: ids,
    answers: ids.map(() => null),
    seen: {},
    cursor: 0,
    complete: false,
    timeLimit: null,
    deadline: null,
    ...overrides,
  };
}
async function seed(page: Page, level: Level, attempts: object) {
  await page.addInitScript(
    ({ key, state }) => {
      if (!localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify(state));
    },
    { key: storageKey, state: { version: 4, level, attempts } },
  );
}
async function start(
  page: Page,
  level: Level = "beginner",
  mode: QuizMode = "mixed",
  length: QuizLength = 15,
) {
  await page.goto("/");
  await page
    .getByRole("button", {
      name: `${levels.find((item) => item.id === level)!.label} level`,
      exact: true,
    })
    .click();
  await page
    .getByRole("button", {
      name: quizModes.find((item) => item.id === mode)!.label,
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: `${length} questions`, exact: true })
    .click();
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
}
async function saved(page: Page) {
  return page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    storageKey,
  );
}
async function currentQuestion(page: Page) {
  const state = await saved(page);
  const progress = state.attempts[state.level];
  return getQuestions(state.level).find(
    (question) => question.id === progress.questionIds[progress.cursor],
  )!;
}

for (const [levelIndex, { id: level }] of levels.entries()) {
  test(`${level} bonus reveals clues, resumes, and keeps a separate score`, async ({ page }) => {
    const base = attempt(level);
    const quizLength = QUIZ_LENGTHS[levelIndex];
    const questionIds = base.questionIds.slice(0, quizLength);
    const regularAnswers = getSessionQuestions({ level, questionIds }).map(
      (question) => question.correct,
    );
    await seed(page, level, {
      [level]: { ...base, questionIds, quizLength, answers: regularAnswers, complete: true },
    });
    await page.goto("/");

    const bonus = bonusCases[level];
    expect(bonus.decisions).toHaveLength(5);
    const modal = page.getByRole("dialog", { name: bonus.title });
    await expect(modal).toHaveCount(0);
    await expect(page.locator(".result-score")).toContainText(`${quizLength} / ${quizLength}`);
    await page.getByRole("button", { name: "Play bonus case" }).click();
    await expect(modal.getByText("New clue")).toHaveCount(0);
    await expect(modal.getByRole("button", { name: "Lock in answer" })).toBeDisabled();
    await expect(modal.getByRole("timer")).toHaveCount(0);

    for (const [index, decision] of bonus.decisions.entries()) {
      const last = index === bonus.decisions.length - 1;
      await expect(modal.getByText(`Decision ${index + 1} of 5`)).toBeVisible();
      await modal.getByRole("button", { name: "Show hint" }).click();
      await expect(modal.getByText(decision.hint, { exact: true })).toBeVisible();
      await expect(modal.getByText("Best answer:")).toBeHidden();
      if (decision.clue) {
        await expect(modal.getByText(decision.clue, { exact: true })).toBeVisible();
      }
      const choice = index === 1
        ? (decision.correct + 1) % decision.options.length
        : decision.partialCredit?.option ?? decision.correct;
      await modal.getByRole("radio", { name: decision.options[choice], exact: true }).click();
      await modal.getByRole("button", { name: last ? "See case feedback" : "Lock in answer" }).click();
      if (index === 0) {
        await expect(modal.getByText("New clue")).toBeVisible();
        const previousFeedback = modal.locator("summary");
        await expect(previousFeedback).toContainText(decision.partialCredit ? "Partial credit · 1/2" : "Correct · 2/2");
        await previousFeedback.click();
        await expect(modal.getByText(decision.explanation, { exact: true })).toBeVisible();
        if (decision.partialCredit) {
          await expect(modal.getByText(decision.partialCredit.reason)).toBeVisible();
        }
        await modal.getByRole("button", { name: "Close bonus" }).click();
        await page.reload();
        await page.getByRole("button", { name: "Resume bonus case" }).click();
      }
    }

    const bestChoices = { beginner: 4, intermediate: 2, expert: 3 }[level];
    const points = { beginner: 8, intermediate: 6, expert: 7 }[level];
    const result = `Bonus complete · ${bestChoices} of 5 best choices`;
    const quality = `Decision score · ${points}/10 points`;
    await expect(modal.getByRole("heading", { name: result })).toBeVisible();
    await expect(modal.getByText(quality, { exact: true })).toBeVisible();
    await expect(modal.getByText("Best answer:")).toHaveCount(5);
    await expect(modal.getByText("Decision 2 · Incorrect")).toBeVisible();
    await modal.getByRole("button", { name: "Back to results" }).click();
    await expect(page.locator(".result-score")).toContainText(`${quizLength} / ${quizLength}`);
    await expect(page.getByRole("region", { name: "Optional bonus" })).toContainText(quality);
    expect((await saved(page)).attempts[level].answers).toEqual(regularAnswers);
    await page.getByRole("button", { name: "Review bonus feedback" }).click();
    await expect(modal.getByRole("heading", { name: result })).toBeVisible();
  });
}

test("600 unique Markdown questions, including 100 AI in Practice questions per level", () => {
  expect(questions).toHaveLength(600);
  expect(new Set(questions.map((question) => question.id)).size).toBe(600);
  expect(new Set(questions.map((question) => question.prompt)).size).toBe(600);
  for (const level of levels) {
    const bank = getQuestions(level.id);
    expect(bank).toHaveLength(200);
    for (const topic of topics)
      expect(bank.filter((question) => question.topic === topic)).toHaveLength(
        topic === "AI in Practice" ? 100 : 20,
      );
    for (const question of bank) {
      expect(new Set(question.options).size).toBe(question.options.length);
      expect(question.correct).toBeGreaterThanOrEqual(0);
      expect(validResponse(question, question.correct)).toBe(true);
      expect(question.explanation.trim()).not.toBe("");
      if (question.topic !== "AI in Practice") {
        expect(question.explanation.length).toBeGreaterThan(question.interaction?.type === "data" ? 10 : 30);
        expect(question.learnMore).toBeTruthy();
      }
      expect(question.source.url).toMatch(/^https:\/\//);
    }
  }
});

test("session sampling respects each length and balances eligible topics", () => {
  for (const { id: level } of levels) {
    for (const { id: mode } of quizModes) {
      const allowed = getModeTopics(mode);
      for (const length of getQuizLengths(mode)) {
        const questionIds = chooseQuestionIds(level, mode, {}, length);
        const chosen = getSessionQuestions({ level, questionIds });
        const counts = allowed.map(
          (topic) => chosen.filter((question) => question.topic === topic).length,
        );
        const available = getQuestions(level).filter(q => allowed.includes(q.topic) && q.interaction);
        if (mode === "mixed" && length === 15) {
          expect(chosen.filter(q => q.interaction)).toHaveLength(10);
          expect(new Set(chosen.map(q => q.interaction?.type)).size).toBeGreaterThanOrEqual(5);
        }
        if (available.some(q => isCompound(q.interaction))) {
          expect(chosen.slice(0, 3).some(q => isCompound(q.interaction))).toBe(true);
        }
        expect(new Set(questionIds).size).toBe(length);
        expect(counts.reduce((sum, count) => sum + count, 0)).toBe(length);
        expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
      }
    }
  }
});

test("fresh Mixed rounds vary the controls without long single-choice runs", () => {
  for (const {id} of levels) {
    const openers = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const questionIds = chooseQuestionIds(id, "mixed", {}, 15);
      const round = getSessionQuestions({level: id, questionIds});
      openers.add(questionIds[0]);
      expect(round.filter(q => !q.interaction)).toHaveLength(5);
      expect(round.slice(0, 3).some(q => isCompound(q.interaction))).toBe(true);
      expect(new Set(round.map(q => q.interaction?.type)).size).toBeGreaterThanOrEqual(5);
      expect(round.some((q, j) => j > 0 && q.interaction?.type === round[j-1].interaction?.type)).toBe(false);
    }
    expect(openers.size).toBeGreaterThan(1);
  }
});

test("each SEO topic keeps 14 varied questions and six standard choices", () => {
  for (const { id: level } of levels) {
    for (const topic of getModeTopics("seo")) {
      const pool = getQuestions(level).filter(q => q.topic === topic);
      expect(pool.filter(q => q.interaction)).toHaveLength(14);
      expect(pool.filter(q => !q.interaction)).toHaveLength(6);
    }
  }
});

test("SEO keeps multiple formats through consecutive rounds at every level", () => {
  for (const { id: level } of levels) {
    for (const length of [15, 20, 30]) {
      const seen: Record<string, number> = {};
      for (let attempt = 0; attempt < 3; attempt++) {
        const questionIds = chooseQuestionIds(level, "seo", seen, length);
        const round = getSessionQuestions({ level, questionIds });
        const remaining = 40 - Object.keys(seen).length;
        expect(questionIds.filter(id => seen[id] === undefined)).toHaveLength(Math.min(length, remaining));
        const varied = round.filter(q => q.interaction);
        if (length === 15 && attempt < 2) expect(varied).toHaveLength(11);
        else expect(varied.length).toBeGreaterThanOrEqual(Math.floor(length * 2 / 3) - 1);
        expect(round.filter(q => isCompound(q.interaction)).length).toBeGreaterThanOrEqual(Math.floor(length / 3));
        expect(isCompound(round[0].interaction)).toBe(true);
        for (const q of round) seen[q.id] = q.correct;
      }
    }
  }
});

test("published quizzes and bonus cases avoid percentage exercises", () => {
  for (const q of questions) {
    const text = [q.prompt, q.context, q.options, q.interaction, q.hint, q.explanation, q.learnMore];
    expect(JSON.stringify(text)).not.toMatch(/%|percent(age)?/i);
  }
  expect(JSON.stringify(bonusCases)).not.toMatch(/%|percent(age)?/i);
});

test("sampling covers unseen questions before repeats", () => {
  for (const level of levels) {
    for (const mode of quizModes) {
      const length = 30;
      const seen: Record<string, number> = {};
      const allowed = getModeTopics(mode.id);
      const poolSize = getQuestions(level.id).filter((question) =>
        allowed.includes(question.topic),
      ).length;
      for (let session = 0; session < Math.floor(poolSize / length); session++) {
        const ids = chooseQuestionIds(level.id, mode.id, seen, length);
        expect(ids).toHaveLength(length);
        expect(new Set(ids).size).toBe(length);
        expect(ids.every((id) => seen[id] === undefined)).toBe(true);
        const chosen = getSessionQuestions({
          level: level.id,
          questionIds: ids,
        });
        for (const topic of allowed)
          expect(
            chosen.filter((question) => question.topic === topic),
          ).toHaveLength(length / allowed.length);
        expect(
          chosen.every((question) => allowed.includes(question.topic)),
        ).toBe(true);
        ids.forEach((id) => (seen[id] = 0));
      }
      expect(Object.keys(seen)).toHaveLength(Math.floor(poolSize / length) * length);
      const remainder = poolSize - Object.keys(seen).length;
      const last = chooseQuestionIds(level.id, mode.id, seen, length);
      expect(last.filter((id) => seen[id] === undefined)).toHaveLength(
        remainder,
      );
      expect(last).toHaveLength(length);
    }
  }
});

test("setup offers four topics and three Mixed quiz lengths, defaulting to 15 questions", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  await expect(
    page.getByRole("group", { name: "Quiz topic" }).getByRole("button"),
  ).toHaveCount(4);
  await expect(
    page.getByRole("button", { name: "Mixed", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  const lengths = page.getByRole("group", { name: "Questions per quiz" });
  await expect(lengths.getByRole("button")).toHaveText([
    "15 questions",
    "20 questions",
    "30 questions",
  ]);
  await expect(
    lengths.getByRole("button", { name: "15 questions" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Optional bonus" })).toHaveCount(0);
  await expect(page.locator(".level-picker-heading")).toContainText(
    "200 questions in this level",
  );
  await expect(
    page.getByRole("heading", { name: "Choose your level" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Beginner level", exact: true }),
  ).toHaveAccessibleDescription(/Build your vocabulary and understand how AI discovery works/);
  await expect(
    page.getByRole("main").getByRole("status"),
  ).toHaveText("Beginner · Mixed · 15 questions · Untimed");
  const setup = await page
    .getByRole("region", { name: "Set up your quiz" })
    .boundingBox();
  const levelPicker = await page
    .getByRole("region", { name: "Choose your level" })
    .boundingBox();
  expect(levelPicker!.y).toBeGreaterThanOrEqual(setup!.y + setup!.height);
  const startButton = await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .boundingBox();
  expect(startButton!.y).toBeGreaterThanOrEqual(levelPicker!.y + levelPicker!.height);
  const learningPath = page.locator(".path-card");
  await expect(learningPath).toBeVisible();
  const path = await learningPath.boundingBox();
  expect(path!.x).toBeCloseTo(setup!.x, 0);
  expect(path!.y).toBeGreaterThanOrEqual(startButton!.y + startButton!.height);
  await page
    .getByRole("button", { name: "Intermediate level", exact: true })
    .click();
  await page.getByRole("button", { name: "SEO", exact: true }).click();
  await page.screenshot({
    path: testInfo.outputPath("quiz-setup.png"),
    fullPage: true,
  });
});

test("quiz modal isolates the question and keeps the selection when closed and resumed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await start(page);
  const dialog = page.getByRole("dialog", { name: "Beginner Mixed quiz" });
  const learnMore = dialog.getByRole("heading", { name: "Want to learn more?" });
  const question = await currentQuestion(page);
  const heading = dialog.getByRole("heading", {
    name: question.prompt,
  });
  await expect(dialog).toHaveAttribute("aria-modal", "true");
  await expect(learnMore).toHaveCount(0);
  await expect(heading).toBeFocused();
  await expect(
    page.getByRole("navigation", { name: "Main navigation" }),
  ).toHaveCount(0);
  await page.mouse.click(2, 2);
  await expect(dialog).toBeVisible();

  await choose(page, question, true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("heading", { level: 2 }).first()).toHaveText(
    "Your quiz is in progress",
  );
  await expect(page.getByRole("region", { name: "Switch level" })).toBeVisible();
  const resume = page.getByRole("button", { name: "Resume quiz" });
  await expect(resume).toBeFocused();
  await resume.click();
  await expect(heading).toBeFocused();
  await expect(dialog.getByRole("button", { name: "Check answer" })).toBeEnabled();
  await dialog.getByRole("button", { name: "Check answer" }).click();
  await expect(dialog.getByRole("status")).toBeVisible();
  await expect(dialog.getByText(`Correct answer: ${answerText(question, question.correct)}`, { exact: true })).toBeInViewport();
  await expect(dialog.getByText(question.explanation, { exact: true })).toBeVisible();
  await expect(learnMore).toBeVisible();
  await dialog.getByRole("button", { name: "Next question" }).click();
  await expect(
    dialog.getByRole("heading", { name: (await currentQuestion(page)).prompt }),
  ).toBeFocused();
  await expect(dialog.locator(".question-content")).toHaveJSProperty(
    "scrollTop",
    0,
  );
  await dialog.getByRole("button", { name: "Close quiz" }).click();
  await expect(resume).toBeFocused();
});

for (const mode of quizModes) {
  test(`${mode.label} sessions contain only the selected focus and persist their question order`, async ({
    page,
  }) => {
    const length = 30;
    await start(page, "intermediate", mode.id, length);
    const state = await saved(page);
    const session = state.attempts.intermediate;
    expect(session.questionIds).toHaveLength(length);
    expect(session.mode).toBe(mode.id);
    expect(
      getSessionQuestions(session).every((question) =>
        getModeTopics(mode.id).includes(question.topic),
      ),
    ).toBe(true);
    await expect(page.locator(".question-counter")).toContainText(`/ ${length}`);
    await page.reload();
    const resume = page.getByRole("button", { name: "Resume quiz" });
    await expect(resume).toBeVisible();
    await expect(page.getByRole("dialog")).toBeHidden();
    expect((await saved(page)).attempts.intermediate.questionIds).toEqual(
      session.questionIds,
    );
    await resume.click();
    const firstQuestion = getSessionQuestions(session)[0];
    await expect(
      page.getByRole("heading", {
        name: firstQuestion.prompt,
        exact: true,
      }),
    ).toBeVisible();
    await choose(page, firstQuestion, true);
    await page.getByRole("button", { name: "Check answer" }).click();
    const feedback = page.getByRole("status");
    await expect(feedback).toContainText(`Correct answer: ${answerText(firstQuestion, firstQuestion.correct)}`);
    await expect(feedback.getByText(firstQuestion.explanation, { exact: true })).toBeVisible();
    if (firstQuestion.learnMore) {
      await expect(page.getByRole("heading", { name: "Want to learn more?" })).toBeVisible();
    }
  });
}

for (const { id: level } of levels) {
  test(`AI in Practice scores a three-question round of ${level} questions`, async ({ page }) => {
    await start(page, level, "ai-practice", 3);
    const session = (await saved(page)).attempts[level];
    const selected = getSessionQuestions(session);
    expect(selected).toHaveLength(3);
    for (const [index, question] of selected.entries()) {
      expect(question.topic).toBe("AI in Practice");
      await choose(page, question);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("status")).toContainText(question.explanation);
      await page.getByRole("button", { name: index === 2 ? "See my results" : "Next question" }).click();
    }
    await page.reload();
    await expect(page.locator(".result-score")).toContainText("3 / 3");
    await expect(page.locator(".topic-breakdown")).toContainText("AI in Practice");
  });
}

test("complete exactly 15 questions, review results, and start an unseen session while keeping bank coverage", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await start(page);
  const firstState = await saved(page);
  const session = firstState.attempts.beginner;
  const selected = getSessionQuestions(session);
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeDisabled();
  const learnMoreHeading = page.getByRole("heading", {
    name: "Want to learn more?",
  });
  await expect(learnMoreHeading).toHaveCount(0);
  for (let index = 0; index < 15; index++) {
    await choose(page, selected[index], index === 0);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("status")).toContainText(
      index === 0 ? `Correct answer: ${answerText(selected[0], selected[0].correct)}` : "That’s right",
    );
    await expect(learnMoreHeading).toBeVisible();
    const linkedArticle = selected[index].learnMore?.match(
      /\[([^\]]+)\]\((https:\/\/klarapelhe\.rs\/[^)]+)\)/,
    );
    if (linkedArticle) {
      await expect(
        page.getByRole("status").getByRole("link", { name: linkedArticle[1] }),
      ).toHaveAttribute("href", linkedArticle[2]);
    }
    if (index === 0) {
      await page.getByRole("button", { name: "Next question" }).click();
      await page.reload();
      await expect(page.getByText("1 of 15 questions answered.")).toBeVisible();
      await page.getByRole("button", { name: "Resume quiz" }).click();
      await expect(page.locator(".question-counter")).toContainText("02 / 15");
      await page.getByRole("button", { name: "Previous", exact: true }).click();
      await expect(page.getByRole("status")).toContainText(`Correct answer: ${answerText(selected[0], selected[0].correct)}`);
      await expect(page.getByRole("status")).toContainText(selected[0].explanation);
      await expect(learnMoreHeading).toBeVisible();
    }
    await page
      .getByRole("button", {
        name: index === 14 ? "See my results" : "Next question",
        exact: true,
      })
      .click();
  }
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "You’re sending strong signals." }),
  ).toBeFocused();
  await expect(page.locator(".result-score")).toContainText("14 / 15");
  const completedAt = (await saved(page)).attempts.beginner.completedAt;
  expect(completedAt).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Play bonus case" })).toBeVisible();
  await expect(page.locator(".path-summary")).toContainText(
    "15 of 200 explored",
  );
  await page.reload();
  await expect(page.locator(".result-score")).toContainText("14 / 15");
  expect((await saved(page)).attempts.beginner.completedAt).toBe(completedAt);
  await page.getByRole("button", { name: "Review your answers" }).click();
  await page
    .getByRole("button", { name: `1. ${selected[0].prompt}`, exact: true })
    .click();
  await expect(page.locator(".review-answer").first()).toContainText(
    `Correct answer: ${answerText(selected[0], selected[0].correct)}`,
  );
  await expect(
    page.locator(".review-answer").first().getByRole("link"),
  ).toHaveAttribute("href", selected[0].source.url);
  await expect(
    page.locator(".review-card [data-slot=accordion-item]"),
  ).toHaveCount(15);
  await page
    .getByRole("button", { name: "Start another quiz", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Keep this quiz", exact: true })
    .click();
  await expect(page.locator(".result-score")).toContainText("14 / 15");
  await page
    .getByRole("button", { name: "Start another quiz", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Continue to quiz setup", exact: true })
    .click();
  await expect(page.locator(".path-summary")).toContainText(
    "15 of 200 explored",
  );
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const next = (await saved(page)).attempts.beginner;
  expect(
    next.questionIds.every((id: string) => !session.questionIds.includes(id)),
  ).toBe(true);
  expect(Object.keys(next.seen)).toHaveLength(15);
  await expect(page.locator(".question-counter")).toContainText("01 / 15");
  expect(errors).toEqual([]);
});

test("level switching keeps independent session length, answers, focus, and bank coverage", async ({
  page,
}) => {
  await start(page, "beginner", "seo");
  const question = await currentQuestion(page);
  await choose(page, question);
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  const original = (await saved(page)).attempts.beginner;
  await page.getByRole("button", { name: "Close quiz" }).click();
  await page.getByRole("button", { name: "Expert level", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Start quiz", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "GEO", exact: true }).click();
  await page
    .getByRole("button", { name: "20 questions", exact: true })
    .click();
  await expect(
    page.getByRole("main").getByRole("status"),
  ).toHaveText("Expert · GEO · 20 questions · Untimed");
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const expert = (await saved(page)).attempts.expert;
  expect(expert.questionIds).toHaveLength(20);
  await page.reload();
  await page.getByRole("button", { name: "Resume quiz" }).click();
  await expect(page.locator(".question-counter")).toContainText("01 / 20");
  await page.getByRole("button", { name: "Close quiz" }).click();
  await expect(
    page.getByRole("button", { name: "Expert level", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".session-summary")).toContainText("20 questions");
  const restart = page.getByRole("button", { name: "or restart the quiz", exact: true });
  await restart.click();
  const restartDialog = page.getByRole("dialog", { name: "Set up another quiz?" });
  await restartDialog.getByRole("button", { name: "Keep this quiz", exact: true }).click();
  expect((await saved(page)).attempts.expert).toEqual(expert);
  await restart.click();
  await restartDialog
    .getByRole("button", { name: "Continue to quiz setup", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "20 questions", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Beginner level", exact: true })
    .click();
  expect((await saved(page)).attempts.beginner).toEqual(original);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Resume quiz", exact: true }).click();
  await expect(page.locator(".question-counter")).toContainText("02 / 15");
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
});

test("v3 100-question coverage migrates to the expanded bank without creating an oversized session", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "signal:quiz:v3",
      JSON.stringify({
        version: 3,
        level: "expert",
        attempts: {
          expert: {
            version: 3,
            level: "expert",
            answers: Array.from({ length: 100 }, (_, index) =>
              index < 12 ? index % 4 : null,
            ),
            cursor: 12,
            complete: false,
            timeLimit: null,
            deadline: null,
          },
        },
      }),
    );
  });
  await page.goto("/");
  await expect(page.locator(".path-summary")).toContainText(
    "12 of 200 explored",
  );
  await expect(
    page.getByRole("button", { name: "Start quiz", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const session = (await saved(page)).attempts.expert;
  expect(session.questionIds).toHaveLength(15);
  expect(Object.keys(session.seen)).toHaveLength(12);
});

test("invalid session IDs and sizes recover to setup while valid bank coverage and other levels survive", async ({
  page,
}) => {
  const id = getQuestions("beginner")[0].id;
  const validExpert = attempt("expert", "geo");
  await seed(page, "beginner", {
    beginner: attempt("beginner", "seo", {
      questionIds: ["nonexistent"],
      answers: [999],
      seen: { [id]: 0 },
    }),
    expert: validExpert,
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Start quiz", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".path-summary")).toContainText(
    "1 of 200 explored",
  );
  await page.getByRole("button", { name: "Expert level", exact: true }).click();
  await page.getByRole("button", { name: "Resume quiz", exact: true }).click();
  await expect(
    page.getByRole("heading", {
      name: getSessionQuestions(validExpert)[0].prompt,
      exact: true,
    }),
  ).toBeVisible();
});

test("blocked storage supports sessions and answering in memory", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Full", "QuotaExceededError");
    };
  });
  await start(page, "beginner", "seo");
  const prompt = await page.getByRole("dialog").locator("h3").first().innerText();
  await choose(page, questions.find(q => q.prompt === prompt)!);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await page.getByRole("button", { name: "Close quiz" }).click();
  await page.getByRole("button", { name: "Expert level", exact: true }).click();
  await page
    .getByRole("button", { name: "Beginner level", exact: true })
    .click();
  await page.getByRole("button", { name: "Resume quiz", exact: true }).click();
  await expect(page.getByRole("status")).toBeVisible();
  await expect(page.locator(".path-summary")).toContainText(
    "1 of 200 explored",
  );
});

test("timers start immediately and persist across reloads and glossary navigation", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") });
  await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"));
  await page.goto("/");
  await page.getByRole("button", { name: "GEO", exact: true }).click();
  await page.getByRole("button", { name: "Timed", exact: true }).click();
  await page.getByLabel("Seconds per answer").selectOption("20");
  await page.clock.runFor(10_000);
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const duration = 20 * extraTime(await currentQuestion(page));
  await expect(page.getByRole("timer")).toContainText(String(duration) + "s remaining");
  await page.getByRole("button", { name: "Close quiz" }).click();
  await expect(
    page.getByRole("button", { name: "Change quiz", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "or restart the quiz", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", { name: "Expert level", exact: true }),
  ).toBeDisabled();
  await page.clock.runFor(2_000);
  await page.reload();
  await expect(page.getByText(/Your timer is still running/)).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Resume quiz" }).click();
  await expect(page.getByRole("timer")).toContainText(String(duration - 2) + "s remaining");
  await page.clock.resume();
  await page.getByRole("button", { name: "Close quiz" }).click();
  await page.getByRole("button", { name: "Glossary", exact: true }).click();
  await page.clock.runFor((duration - 2) * 1000);
  await page
    .getByRole("button", { name: "Learning path", exact: true })
    .click();
  await page.getByRole("button", { name: "Resume quiz" }).click();
  await expect(page.getByRole("status")).toContainText("Time’s up");
  const expiredQuestion = await currentQuestion(page);
  await expect(page.getByRole("status")).toContainText(`Correct answer: ${answerText(expiredQuestion, expiredQuestion.correct)}`);
  await expect(page.getByRole("status")).toContainText(expiredQuestion.explanation);
  await expect(
    page.getByRole("heading", { name: "Want to learn more?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Close quiz" }).click();
  await expect(
    page.getByRole("button", { name: "Change quiz", exact: true }),
  ).toBeEnabled();
  await expect(page.locator(".path-summary")).toContainText(
    "1 of 200 explored",
  );
});

test("expired saved deadline locks immediately and timeout counts in 30-question results", async ({
  page,
}) => {
  await page.clock.install();
  const base = attempt("expert", "seo");
  const selected = getSessionQuestions(base);
  await seed(page, "expert", {
    expert: {
      ...base,
      answers: selected.map((question, index) =>
        index === 29 ? null : question.correct,
      ),
      cursor: 29,
      timeLimit: 1,
      deadline: Date.now() - 1000,
    },
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Resume quiz" }).click();
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await expect(
    page.getByRole("heading", { name: "Want to learn more?" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "See my results", exact: true })
    .click();
  await expect(page.locator(".result-score")).toContainText("29 / 30");
  await page
    .getByRole("button", { name: `30. ${selected[29].prompt}`, exact: true })
    .click();
  await expect(page.locator(".review-answer").last()).toContainText(
    "Your answer: Time ran out",
  );
  await expect(page.locator(".topic-breakdown")).toContainText("SEO");
  await expect(page.locator(".topic-breakdown")).not.toContainText("NaN");
});

test("older completed quizzes can personalize and download both PDFs, even at zero percent", async ({ page }) => {
  const base = attempt("beginner", "seo");
  await seed(page, "beginner", {
    beginner: { ...base, complete: true, answers: base.questionIds.map(() => -1) },
  });
  await page.goto("/");
  await expect(page.locator(".result-score strong")).toHaveText("0%");
  await page.getByRole("button", { name: "Add your name" }).click();
  await page.getByLabel("Name on certificate").fill("Ana Petrović 李");
  await page.getByRole("button", { name: "Save name" }).click();
  await page.reload();
  await expect(page.getByRole("img", { name: /Certificate of Completion, Ana Petrović 李, Beginner SEO quiz$/ })).toBeVisible();
  for (const kind of ["results", "certificate"]) {
    const file = page.waitForEvent("download");
    await page.getByRole("button", { name: `Download ${kind} PDF` }).click();
    const download = await file;
    expect(await download.failure()).toBeNull();
    expect(download.suggestedFilename()).toMatch(new RegExp(`Beginner SEO quiz - ${kind}\\.pdf$`, "i"));
  }
});

test("glossary search and keyboard topic and answer choices work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "SEO", exact: true }).focus();
  await page.keyboard.press("Space");
  await expect(
    page.getByRole("button", { name: "SEO", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const first = page.getByRole("dialog").locator('[role="radio"], input[type="checkbox"], select, .quiz-compound button').first();
  await first.focus();
  await page.keyboard.press("Space");
  if (await first.evaluate(el => el.tagName === "SELECT")) {
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(first).not.toHaveValue("-1");
  } else if (await first.getAttribute("aria-pressed") !== null) {
    await expect(first).toHaveAttribute("aria-pressed", "true");
  } else await expect(first).toBeChecked();
  await page.getByRole("button", { name: "Close quiz" }).click();
  await page.getByRole("button", { name: "Glossary", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search glossary" })
    .fill("structured data");
  await expect(page.locator(".glossary-card")).toHaveCount(1);
  await page
    .getByRole("textbox", { name: "Search glossary" })
    .fill("unfindable");
  await expect(
    page.getByRole("heading", { name: "No terms found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.locator(".glossary-card")).toHaveCount(glossary.length);
});

test("setup, sessions, and results fit small and medium screens", async ({
  page,
}) => {
  await page.goto("/");
  for (const level of levels) {
    await page
      .getByRole("button", { name: `${level.label} level`, exact: true })
      .click();
    for (const width of [320, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      ).toBe(false);
    }
    await page
      .getByRole("button", { name: "Start quiz", exact: true })
      .click();
    for (const width of [320, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
      ).toBe(false);
    }
    await page.getByRole("button", { name: "Close quiz" }).click();
  }
});

test("an Intermediate Mixed question shows its hint after selection and the next hint starts closed", async ({ page }) => {
  const pool = getQuestions("intermediate").filter((item) => getModeTopics("mixed").includes(item.topic));
  const first = pool.find((item) => item.id === "intermediate-language")!;
  const second = pool.find((item) => item.id !== first.id)!;
  const questionIds = [first, second, ...pool.filter((item) => item !== first && item !== second)]
    .slice(0, 15)
    .map((item) => item.id);
  await seed(page, "intermediate", {
    intermediate: attempt("intermediate", "mixed", {
      quizLength: 15,
      questionIds,
      answers: questionIds.map(() => null),
    }),
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Resume quiz" }).click();

  const dialog = page.getByRole("dialog");
  const clue = dialog.getByText(first.hint!, { exact: true });
  const show = dialog.getByRole("button", { name: "Show hint" });
  const check = dialog.getByRole("button", { name: "Check answer" });
  await expect(clue).toBeHidden();
  await expect(check).toBeDisabled();
  const choice = dialog.getByRole("radio", { name: first.options[3], exact: true });
  await choice.click();
  await show.focus();
  await page.keyboard.press("Enter");
  await expect(clue).toBeVisible();
  await expect(choice).toBeChecked();
  await dialog.getByRole("button", { name: "Hide hint" }).click();
  await expect(clue).toBeHidden();
  await check.click();
  await expect(dialog.locator(".option-correct")).toContainText(first.options[first.correct]);
  await expect(show).toHaveCount(0);
  await dialog.getByRole("button", { name: "Next question" }).click();
  await expect(dialog.getByRole("heading", { name: second.prompt })).toBeVisible();
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await show.click();
  await expect(dialog.getByText(second.hint!, { exact: true })).toBeVisible();
});

test("long quiz text stays readable and fits the dialog on narrow screens", async ({
  page,
}) => {
  const level = "expert";
  const longest = getQuestions(level).filter((item) => getModeTopics("mixed").includes(item.topic)).reduce((current, item) => {
    const length = Math.max(...item.options.map((option) => option.length));
    const longestSoFar = Math.max(...current.options.map((option) => option.length));
    return length > longestSoFar ? item : current;
  });
  const otherIds = chooseQuestionIds(level, "mixed", {}, 30).filter(
    (id) => id !== longest.id,
  );
  const questionIds = [longest.id, ...otherIds.slice(0, 14)];
  await seed(page, level, {
    [level]: attempt(level, "mixed", {
      quizLength: 15,
      questionIds,
      answers: questionIds.map(() => null),
    }),
  });
  await page.setViewportSize({ width: 320, height: 600 });
  await page.goto("/");
  await page.getByRole("button", { name: "Resume quiz", exact: true }).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: longest.prompt })).toBeVisible();
  await expect(dialog.locator(".answer-text").first()).toHaveCSS("font-size", "16px");
  await dialog.getByRole("radio").first().click();
  await dialog.getByRole("button", { name: "Check answer" }).click();
  await expect(dialog.locator(".answer-explanation p").first()).toHaveCSS("line-height", "24.8px");
  const contentFits = await dialog.locator(".question-content").evaluate(
    (content) => content.scrollWidth <= content.clientWidth,
  );
  expect(contentFits).toBe(true);
  await expect(dialog.getByRole("button", { name: "Next question" })).toBeEnabled();
});

test("timer choices are exactly 15, 20, and 30 seconds", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Timed", exact: true }).click();
  await expect(
    page.getByLabel("Seconds per answer").locator("option"),
  ).toHaveText(["15s", "20s", "30s"]);
});

test("Next question starts its timer without a readiness screen", async ({
  page,
}) => {
  await page.clock.install();
  const base = attempt("beginner", "geo");
  const selected = getSessionQuestions(base);
  await seed(page, "beginner", {
    beginner: {
      ...base,
      answers: selected.map((question, index) =>
        index === 0 ? question.correct : null,
      ),
      timeLimit: 15,
    },
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Resume quiz" }).click();
  await page
    .getByRole("button", { name: "Next question", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: selected[1].prompt, exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("timer")).toContainText(String(15 * extraTime(selected[1])) + "s remaining");
  await expect(
    page.getByRole("button", { name: "Start question", exact: true }),
  ).toHaveCount(0);
});

for (const seconds of [15, 20, 30]) {
  test(`${seconds}-second choice controls every question without extra starts`, async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");
    await page.getByRole("button", { name: "Timed", exact: true }).click();
    await page.getByLabel("Seconds per answer").selectOption(String(seconds));
    await page
      .getByRole("button", { name: "Start quiz", exact: true })
      .click();
    const first = await currentQuestion(page);
    await expect(
      page.getByRole("heading", { name: first.prompt, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("timer")).toContainText(
      `${seconds * extraTime(first)}s remaining`,
    );
    await page.clock.runFor((seconds * extraTime(first) - 1) * 1000);
    await expect(page.getByRole("timer")).toContainText("1s remaining");
    await page.clock.runFor(1000);
    await expect(page.getByRole("status")).toContainText("Time’s up");
    await page.clock.runFor(60_000);
    await expect(page.getByRole("status")).toContainText("Time’s up");
    await page
      .getByRole("button", { name: "Next question", exact: true })
      .click();
    const next = await currentQuestion(page);
    await expect(
      page.getByRole("heading", { name: next.prompt, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("timer")).toContainText(
      `${seconds * extraTime(next)}s remaining`,
    );
    await expect(
      page.getByRole("heading", { name: /Ready for question/ }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Start question", exact: true }),
    ).toHaveCount(0);
    await choose(page, next);
    await page
      .getByRole("button", { name: "Check answer", exact: true })
      .click();
    await page.clock.runFor((seconds + 1) * 1000);
    await expect(page.getByRole("status")).toContainText("That’s right");
    await expect(page.getByRole("timer")).toHaveCount(0);
    await page.getByRole("button", { name: "Previous", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Time’s up");
    await expect(page.getByRole("timer")).toHaveCount(0);
  });
}

test("old paused attempts resume directly with a supported duration and keep answers", async ({
  page,
}) => {
  await page.clock.install();
  const base = attempt("beginner", "geo");
  await seed(page, "beginner", { beginner: { ...base, timeLimit: 5 } });
  await page.goto("/");
  const resume = page.getByRole("button", { name: "Resume quiz" });
  await expect(resume).toBeVisible();
  expect((await saved(page)).attempts.beginner.deadline).toBeNull();
  await resume.click();
  await expect(
    page.getByRole("heading", {
      name: getSessionQuestions(base)[0].prompt,
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("timer")).toContainText(String(15 * extraTime(getSessionQuestions(base)[0])) + "s remaining");
  expect((await saved(page)).attempts.beginner.questionIds).toEqual(
    base.questionIds,
  );
  await expect(
    page.getByRole("button", { name: "Start question", exact: true }),
  ).toHaveCount(0);
});

test("edited question revisions reset the affected quiz and keep unchanged coverage", async ({
  page,
}) => {
  const base = attempt("beginner", "mixed");
  const first = getQuestions("beginner").find(
    (question) => question.id === base.questionIds[0],
  )!;
  const other = getQuestions("beginner").find(
    (question) => question.id === base.questionIds[1],
  )!;
  const revisions = Object.fromEntries(
    getQuestions("beginner").map((question) => [
      question.id,
      question.revision,
    ]),
  );
  await seed(page, "beginner", {
    beginner: {
      ...base,
      seen: { [first.id]: first.correct, [other.id]: other.correct },
      questionRevisions: { ...revisions, [first.id]: "old-content" },
    },
    expert: attempt("expert", "geo"),
  });
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Start quiz", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".path-summary")).toContainText(
    "1 of 200 explored",
  );
  await page.getByRole("button", { name: "Expert level", exact: true }).click();
  await page.getByRole("button", { name: "Resume quiz", exact: true }).click();
  await expect(page.locator(".question-counter")).toContainText("/ 30");
});

const pilots = {
  beginner: ["citation", "sitemap", "canonical", "evidence", "generation"],
  intermediate: ["sitemap-canonical", "citation-vs-endorsement", "price", "source-vs-live", "conversion"],
  expert: ["pseudoreplication", "classifier", "citation-chain", "did", "simpson"],
};

for (const { id: level } of levels) {
  test(level + " pilot grades five questions and restores feedback", async ({ page }) => {
    const ids = pilots[level].map(id => level + "-" + id);
    const rest = getQuestions(level).filter(q => !ids.includes(q.id)).slice(0, 10);
    const questionIds = [...ids, ...rest.map(q => q.id)];
    const selected = getSessionQuestions({ level, questionIds });
    const answers = selected.map((q, i) => i < 5 ? null : q.correct);
    await seed(page, level, { [level]: attempt(level, "mixed", { questionIds, quizLength: 15, answers }) });
    await page.goto("/");
    await page.getByRole("button", {name: "Resume quiz"}).click();
    const dialog = page.getByRole("dialog");
    for (const [i, q] of selected.slice(0, 5).entries()) {
      await expect(dialog.getByRole("heading", { name: q.prompt, exact: true })).toBeVisible();
      if (q.interaction?.type === "data") await expect(dialog.getByRole("table")).toBeVisible();
      const check = dialog.getByRole("button", {name:"Check answer"});
      await expect(check).toBeDisabled();
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      await choose(page, q);
      await check.click();
      await expect(dialog.getByRole("status")).toContainText("That’s right");
      expect((await saved(page)).attempts[level].answers[i]).toBe(q.correct);
      if (i === 2) {
        await page.reload();
        await page.getByRole("button", {name: "Resume quiz"}).click();
        await expect(dialog.getByRole("status")).toContainText("That’s right");
      }
      await dialog.getByRole("button", {name: i === 4 ? "See my results" : "Next question"}).click();
    }
    await expect(page.locator(".result-score")).toContainText("15 / 15");
  });
}

test("partial responses stay ungraded and incorrect pairs earn no point", async ({ page }) => {
  const first = getQuestions("beginner").find(q => q.id === "beginner-canonical")!;
  const rest = getQuestions("beginner").slice(0, 14);
  const questionIds = [first.id, ...rest.map(q => q.id)];
  await seed(page, "beginner", {
    beginner: attempt("beginner", "mixed", {
      questionIds, quizLength: 15, answers: [null, ...rest.map(q => q.correct)],
    }),
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Resume quiz" }).click();
  const dialog = page.getByRole("dialog");
  const check = dialog.getByRole("button", { name: "Check answer" });
  const selects = dialog.getByRole("combobox");
  if (await dialog.locator(".quiz-drag-bank").isVisible()) {
    await dialog.locator(".quiz-drag-bank").getByText(first.options[0], { exact: true })
      .dragTo(dialog.locator(".quiz-match").first());
  } else {
    await selects.first().selectOption("0");
  }
  await expect(selects.first()).toHaveValue("0");
  await expect(check).toBeDisabled();
  await selects.nth(1).selectOption("2");
  await selects.nth(2).selectOption("1");
  await check.click();
  await expect(dialog.getByRole("status")).toContainText(answerText(first, first.correct));
  await expect(dialog.locator(".option-wrong")).toHaveCount(2);
  await expect(dialog.locator(".option-correct")).toHaveCount(1);
  await dialog.getByRole("button", { name: "See my results" }).click();
  await expect(page.locator(".result-score")).toContainText("14 / 15");
});
