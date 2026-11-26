import { expect, test } from "@playwright/test";
import { interviews } from "../lib/interviews";

test("interview practice keeps each role's answers separate from quiz progress", async ({
  page,
}) => {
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
      const next = page.getByRole("button", {
        name:
          index === item.rounds.length - 1
            ? "Finish interview"
            : "Next question",
      });
      await field.fill("   ");
      await expect(next).toBeDisabled();
      const answer = `My reasoning for ${round.topic}`;
      await field.fill(answer);
      if (index === 0) {
        await navigation.getByRole("button", { name: "Glossary" }).click();
        await interviewsTab.click();
        await expect(field).toHaveValue(answer);
      }
      await next.click();
    }
    await expect(
      page.getByRole("heading", { name: "Interview debrief" }),
    ).toBeFocused();
    for (const round of item.rounds) {
      await expect(page.getByText(round.prompt, { exact: true })).toBeVisible();
      await expect(
        page.getByText(`My reasoning for ${round.topic}`, { exact: true }),
      ).toBeVisible();
      await expect(page.getByText(round.notes, { exact: true })).toBeVisible();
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
