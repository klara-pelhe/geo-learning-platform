import { expect, test } from "@playwright/test";

test("complete a quiz, retain progress, review answers, and reset", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "What does SEO stand for?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeDisabled();
  await page.screenshot({
    path: testInfo.outputPath("foundations.png"),
    fullPage: true,
  });
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("One to remember");
  await expect(page.getByRole("status")).toContainText(
    "Search Engine Optimization",
  );
  await page.getByRole("button", { name: "Next question" }).click();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "What is the main goal of SEO?" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("One to remember");
  await page.getByRole("button", { name: "Next question" }).click();
  const correctOptions = [
    0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2,
    3, 0, 1, 2, 3, 0, 1, 2, 3, 0,
  ];
  for (let index = 1; index < correctOptions.length; index++) {
    if (index === 15 || index === 24) {
      await expect(page.locator(".question-counter")).toContainText(`/ 25`);
      await expect(page.locator(".topic-badge")).toContainText("Technical SEO");
      await expect(page.locator(".path-step-active")).toContainText("10 questions");
      await expect(page.locator(".path-step-done")).toHaveCount(3);
    }
    await page.getByRole("radio").nth(correctOptions[index]).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("status")).toContainText("That’s right");
    await page
      .getByRole("button", {
        name: index === 24 ? "See my results" : "Next question",
      })
      .click();
  }
  await expect(
    page.getByRole("heading", { name: "You’re sending strong signals." }),
  ).toBeVisible();
  await expect(page.locator(".result-score")).toContainText("24 / 25");
  await expect(page.locator(".path-step-done")).toHaveCount(4);
  await expect(page.locator(".topic-breakdown")).toContainText("10 / 10 correct");
  await page.reload();
  await expect(page.locator(".result-score")).toContainText("24 / 25");
  await page.getByRole("button", { name: "Review your answers" }).click();
  await page
    .getByRole("button", { name: "1. What does SEO stand for?" })
    .click();
  await expect(page.locator(".review-answer").first()).toContainText(
    "Correct answer: Search Engine Optimization",
  );
  await page.getByRole("button", {
    name: "25. Which tool helps you check how Google has indexed a specific URL?",
  }).click();
  await expect(page.locator(".review-answer").last()).toContainText("URL Inspection");
  await expect(page.locator(".review-answer").last().getByRole("link")).toHaveAttribute(
    "href", "https://support.google.com/webmasters/answer/9012289",
  );
  await page.getByRole("button", { name: "My progress", exact: true }).click();
  await expect(page.locator(".stats-grid")).toContainText("100%");
  await page.getByRole("button", { name: "Reset quiz progress" }).click();
  await page.getByRole("button", { name: "Keep my progress" }).click();
  await expect(page.locator(".stats-grid")).toContainText("100%");
  await page.getByRole("button", { name: "Reset quiz progress" }).click();
  await page.getByRole("button", { name: "Start fresh" }).click();
  await expect(
    page.getByRole("heading", { name: "What does SEO stand for?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
});

test("glossary search, keyboard selection, and narrow layout work", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const first = page.getByRole("radio").first();
  await first.focus();
  await page.keyboard.press("Space");
  await expect(first).toBeChecked();
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Glossary", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search glossary" })
    .fill("structured data");
  await expect(page.locator(".glossary-card")).toHaveCount(1);
  await expect(page.locator(".glossary-card")).toContainText("Structured data");
  await page
    .getByRole("textbox", { name: "Search glossary" })
    .fill("unfindable-term");
  await expect(
    page.getByRole("heading", { name: "No terms found" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.locator(".glossary-card")).toHaveCount(12);
  await page.screenshot({
    path: testInfo.outputPath("glossary.png"),
    fullPage: true,
  });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("invalid saved progress recovers safely", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "signal:foundations:v2",
      '{"version":2,"answers":[999],"cursor":200,"complete":true}',
    ),
  );
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "What does SEO stand for?" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Check answer" }),
  ).toBeDisabled();
});

test("old 15-question attempts start fresh for the expanded quiz", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("signal:foundations:v1", JSON.stringify({
      version: 1,
      answers: Array.from({ length: 15 }, () => 0),
      cursor: 14,
      complete: true,
    }));
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What does SEO stand for?" })).toBeVisible();
  await expect(page.locator(".question-counter")).toContainText("/ 25");
  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  await expect(page.locator(".path-summary")).toContainText("0 of 25 answered");
});

test("quiz remains usable when storage writes are blocked", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("Storage is full", "QuotaExceededError");
    };
  });
  await page.goto("/");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(
    page.getByRole("heading", { name: "What is the main goal of SEO?" }),
  ).toBeVisible();
});

test("quiz fits small and medium screens", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  }
});

test("timed questions expire, lock answers, and start immediately on Next question", async ({
  page,
}, testInfo) => {
  const now = new Date();
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(now.getTime() + 1_000));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(
    page.getByRole("button", { name: "Without timer", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "With timer", exact: true }).click();
  await expect(page.getByLabel("Seconds per answer")).toHaveValue("15");
  await expect(
    page.getByLabel("Seconds per answer").locator("option"),
  ).toHaveText(["10s", "15s", "20s"]);
  await page.screenshot({
    path: testInfo.outputPath("dark-timer-settings.png"),
    fullPage: true,
    animations: "disabled",
  });
  await expect(
    page.getByRole("heading", { name: "What does SEO stand for?" }),
  ).toHaveCount(0);
  // Time does not run until the learner starts the question.
  await page.clock.runFor(15_000);
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByRole("button", { name: "Start question" }).click();
  await expect(page.getByRole("timer")).toContainText("15s remaining");
  await page.getByRole("radio").first().check();
  await page.clock.runFor(14_000);
  await expect(page.getByRole("timer")).toContainText("1s remaining");
  await page.screenshot({
    path: testInfo.outputPath("dark-timer-active.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.clock.runFor(1_000);
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await expect(page.getByRole("status")).toContainText(
    "Correct answer: Search Engine Optimization",
  );
  await expect(page.getByRole("radio").first()).toBeDisabled();
  await expect(page.getByRole("button", { name: "Check answer" })).toHaveCount(
    0,
  );
  await page.clock.runFor(20_000);
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(
    page.getByRole("heading", { name: "What is the main goal of SEO?" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Start question" })).toHaveCount(0);
  await expect(page.getByRole("timer")).toContainText("15s remaining");
  await expect(
    page.getByRole("button", { name: "Previous", exact: true }),
  ).toBeDisabled();
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.clock.runFor(17_000);
  await expect(page.getByRole("status")).toContainText("That’s right");
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Time’s up");
});

for (const seconds of [10, 20]) {
  test(`${seconds}-second timers retain their deadlines through reloads and navigation`, async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto("/");
    await page.getByRole("button", { name: "With timer", exact: true }).click();
    await page.getByLabel("Seconds per answer").selectOption(String(seconds));
    await page.getByRole("button", { name: "Start question" }).click();
    await page.clock.runFor(2_000);
    await page.reload();
    await expect(page.getByRole("timer")).toContainText(`${seconds - 2}s remaining`);
    await page.getByRole("button", { name: "Glossary", exact: true }).click();
    await page.clock.runFor((seconds - 2) * 1_000);
    await page
      .getByRole("button", { name: "Learning path", exact: true })
      .click();
    await expect(page.getByRole("status")).toContainText("Time’s up");
    await page.reload();
    await expect(page.getByRole("status")).toContainText("Time’s up");
    await page.getByRole("button", { name: "Next question" }).click();
    await expect(page.getByRole("button", { name: "Start question" })).toHaveCount(0);
    await expect(page.getByRole("timer")).toContainText(`${seconds}s remaining`);
    await page.clock.runFor(1_000);
    await expect(page.getByRole("timer")).toContainText(`${seconds - 1}s remaining`);
  });
}

test("older timer settings keep saved answers and active deadlines", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem("signal:foundations:v2", JSON.stringify({
      version: 2,
      answers: Array.from({ length: 25 }, (_, index) => index === 0 ? 0 : null),
      cursor: 1,
      complete: false,
      timeLimit: 5,
      deadline: Date.now() + 3_000,
    })),
  );
  await page.reload();
  await expect(page.getByRole("timer")).toContainText("3s remaining");
  await expect(page.locator(".path-summary")).toContainText("1 of 25 answered");
  await page.clock.runFor(3_000);
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await page.getByRole("button", { name: "Next question" }).click();
  await expect(page.getByRole("timer")).toContainText("10s remaining");
});

test("a saved expired deadline locks immediately after reopening the quiz", async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "signal:foundations:v2",
      JSON.stringify({
        version: 2,
        answers: Array(25).fill(null),
        cursor: 0,
        complete: false,
        timeLimit: 10,
        deadline: Date.now() - 1_000,
      }),
    );
  });
  await page.goto("/");
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await expect(page.getByRole("radio").first()).toBeDisabled();
});

test("timeouts count in results and review, and restarting allows untimed play", async ({
  page,
}) => {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "signal:foundations:v2",
      JSON.stringify({
        version: 2,
        answers: Array.from({ length: 25 }, (_, index) =>
          index === 24 ? null : index % 4,
        ),
        cursor: 24,
        complete: false,
        timeLimit: 10,
        deadline: null,
      }),
    ),
  );
  await page.reload();
  await page.getByRole("button", { name: "Start question" }).click();
  await page.clock.runFor(10_000);
  await expect(page.getByRole("status")).toContainText("Time’s up");
  await page.getByRole("button", { name: "See my results" }).click();
  await expect(page.locator(".result-score")).toContainText("24 / 25");
  await expect(page.locator(".path-step-done")).toHaveCount(4);
  await page
    .getByRole("button", {
      name: "25. Which tool helps you check how Google has indexed a specific URL?",
    })
    .click();
  await expect(page.locator(".review-answer").last()).toContainText(
    "Your answer: Time ran out",
  );
  await expect(page.locator(".review-answer").last()).toContainText(
    "Correct answer: The URL Inspection tool",
  );
  await page.reload();
  await expect(page.locator(".result-score")).toContainText("24 / 25");
  await page.getByRole("button", { name: "Try the quiz again" }).click();
  await page.getByRole("button", { name: "Start fresh" }).click();
  await expect(page.getByLabel("Seconds per answer")).toHaveValue("10");
  await page
    .getByRole("button", { name: "Without timer", exact: true })
    .click();
  await page.reload();
  await page.clock.runFor(20_000);
  await expect(
    page.getByRole("heading", { name: "What does SEO stand for?" }),
  ).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveCount(0);
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
});

test("timer choices fit small and medium screens", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "With timer", exact: true }).click();
  for (const width of [320, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  }
});
