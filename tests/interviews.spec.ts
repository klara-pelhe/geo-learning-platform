import { expect, test } from "@playwright/test";
import { interviews } from "../lib/interviews";
import { scoreResponse } from "../lib/interview-scoring";

test("interview rubrics credit the reference answers and require more than repeating the question", () => {
  for (const { rounds } of interviews) {
    for (const { topic, notes, prompt, rubric } of rounds) {
      expect(scoreResponse(notes, rubric).earned, topic).toBe(rubric.length);
      for (const point of rubric) {
        expect(scoreResponse(point.label, [point]).earned, point.label).toBe(1);
      }
      for (const answer of [prompt, "", "I like ice cream."]) {
        expect(scoreResponse(answer, rubric).earned, topic).toBe(0);
      }
    }
  }
});

test("a paraphrased interview point counts once and identifies what to add", () => {
  const { rubric } = interviews[0].rounds[0];
  const point = "Find the queries that lost traffic in GSC.";
  const partial = scoreResponse(point.repeat(3), rubric);
  expect(partial.points.map((item) => item.matched)).toEqual([true, false, false]);
  expect(scoreResponse("I wouldn't check the queries that lost traffic.", rubric).earned).toBe(0);
  expect(scoreResponse(
    point + " Check for ranking changes and compare demand year-over-year.",
    rubric,
  ).earned).toBe(3);

  const geoRound = interviews[1].rounds.find((round) => round.topic === "Spotting a weak comparison")!;
  expect(scoreResponse(
    "Use only prompts common to both months. Report the added prompts separately. Give raw numbers as well as percentages.",
    geoRound.rubric,
  ).earned).toBe(3);
  const technicalRound = interviews[2].rounds.find((round) => round.topic === "Tracing a redirect chain")!;
  expect(scoreResponse(
    "Trace all hops and confirm the destination returns 200. Send every old URL straight there with a 301. Update internal links and verify the original URLs.",
    technicalRound.rubric,
  ).earned).toBe(3);
});

test("the content writer interview credits a specific rewrite over a vague claim", () => {
  const writer = interviews.find(({ id }) => id === "content-writer")!;
  expect(writer.rounds).toHaveLength(20);
  const rewrite = writer.rounds.find(({ topic }) => topic === "Writing clear, self-contained answers")!;
  expect(scoreResponse("Email marketing is very effective.", rewrite.rubric).earned).toBe(0);
  expect(scoreResponse(
    "A personalized welcome email can encourage new subscribers to make their first purchase.",
    rewrite.rubric,
  ).earned).toBe(3);
});

test("interview practice keeps each role's answers separate from quiz progress", async ({
  page,
}) => {
  // Exercise all 50 rounds in one session to verify progress across roles.
  test.setTimeout(180_000);
  await page.goto("/");
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  await page.getByRole("button", { name: "Close quiz" }).click();
  const quizState = () =>
    page.evaluate(() => localStorage.getItem("signal:quiz:v4"));
  const originalQuiz = await quizState();
  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  const interviewsTab = navigation.getByRole("button", {
    name: "Interview simulations",
  });
  await interviewsTab.click();
  await expect(
    page.getByRole("heading", { name: "Choose your level" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Start interview for Technical SEO Specialist" }),
  ).toBeVisible();

  for (const item of interviews) {
    expect(item.rounds.length).toBeGreaterThanOrEqual(10);
    expect(new Set(item.rounds.map((round) => round.topic)).size).toBe(
      item.rounds.length,
    );
    await page
      .getByRole("button", { name: `Start interview for ${item.role}` })
      .click();
    const field = page.getByRole("textbox", { name: "Your response" });
    for (const [index, round] of item.rounds.entries()) {
      await expect(page.getByText(round.prompt, { exact: true })).toBeVisible();
      await expect(
        page.getByRole("heading", {
          name: index === 0 ? item.title : round.topic,
        }),
      ).toBeFocused();
      if (index === 0) {
        await page.getByRole("button", { name: "Show hint" }).click();
        await expect(page.getByText(round.hint, { exact: true })).toBeVisible();
      } else if (index === 1) {
        await expect(page.getByRole("button", { name: "Show hint" })).toHaveAttribute("aria-expanded", "false");
      }
      const next = page.getByRole("button", {
        name:
          index === item.rounds.length - 1
            ? "Finish interview"
            : "Next question",
      });
      await field.fill("   ");
      await expect(next).toBeDisabled();
      const answer = index === 0 ? round.notes : "I would investigate further.";
      await field.fill(answer);
      if (index === 0) {
        await navigation.getByRole("button", { name: "Glossary" }).click();
        await interviewsTab.click();
        await expect(field).toHaveValue(answer);
        await page.getByRole("button", { name: "Check my response" }).click();
        const feedback = page.getByRole("region", { name: "Response feedback" });
        await expect(feedback.getByText("Key points matched · 3 of 3")).toBeVisible();
        await field.fill("I would investigate further.");
        await expect(feedback).toBeHidden();
        await page.getByRole("button", { name: "Check my response" }).click();
        await expect(feedback.getByText("Key points matched · 0 of 3")).toBeVisible();
        await field.fill(answer);
      }
      await next.click();
    }
    await expect(
      page.getByRole("heading", { name: "Interview debrief" }),
    ).toBeFocused();
    const possible = item.id === "content-writer" ? 60 : 30;
    await expect(page.getByText(`Estimated score · 3/${possible}`)).toBeVisible();
    for (const [index, round] of item.rounds.entries()) {
      const review = page.getByRole("article").filter({ has: page.getByRole("heading", { name: round.topic }) });
      await expect(review.getByText(round.prompt, { exact: true })).toBeVisible();
      await expect(review.locator(".interview-transcript")).toHaveText(index === 0 ? round.notes : "I would investigate further.");
      await expect(review.locator(".interview-feedback").getByText(round.notes, { exact: true })).toBeVisible();
      await expect(review.getByText(`Key points matched · ${index === 0 ? 3 : 0} of 3`)).toBeVisible();
    }
    await page.getByRole("button", { name: "Choose another role" }).click();
    await expect(
      page.getByRole("button", { name: `Review answers for ${item.role}` }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole("button", { name: /^Review answers for/ }),
  ).toHaveCount(interviews.length);
  expect(await quizState()).toBe(originalQuiz);
});
