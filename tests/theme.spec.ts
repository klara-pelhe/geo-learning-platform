import { choose } from "./answer";
import { expect, test } from "@playwright/test";
import { getQuestions } from "../lib/quiz";

test("theme follows the system, supports the keyboard, and remembers a choice", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const themeSwitch = page.getByRole("switch", { name: "Dark mode" });
  await expect(themeSwitch).not.toBeChecked();

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(themeSwitch).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page
    .getByRole("button", { name: "Start quiz", exact: true })
    .click();
  const id = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("signal:quiz:v4")!).attempts.beginner
        .questionIds[0],
  );
  const question = getQuestions("beginner").find(
    (question) => question.id === id,
  )!;
  await choose(page, question);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur();
    window.scrollTo(0, 0);
  });
  await page.screenshot({
    path: testInfo.outputPath("dark-quiz.png"),
    fullPage: true,
    animations: "disabled",
  });

  await page.getByRole("button", { name: "Close quiz" }).click();
  await expect(page.getByRole("button", { name: "Resume quiz" })).toBeFocused();
  await themeSwitch.focus();
  await page.keyboard.press("Space");
  await expect(themeSwitch).not.toBeChecked();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  const resume = page.getByRole("button", { name: "Resume quiz" });
  await resume.click();
  await expect(page.getByRole("status")).toContainText("That’s right");
  await page.screenshot({
    path: testInfo.outputPath("light-quiz.png"),
    fullPage: true,
    animations: "disabled",
  });

  await page.getByRole("button", { name: "Close quiz" }).click();
  await themeSwitch.click();
  await expect(themeSwitch).toBeChecked();
  await page.reload();
  await expect(resume).toBeVisible();
  await expect(themeSwitch).toBeChecked();
  await page.emulateMedia({ colorScheme: "light" });
  await expect(themeSwitch).toBeChecked();
  await page.getByRole("button", { name: "Glossary", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Search glossary" })
    .fill("structured data");
  await expect(page.locator(".glossary-card")).toHaveCount(1);
  await page.screenshot({
    path: testInfo.outputPath("dark-glossary.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "My progress", exact: true }).click();
  await page
    .getByRole("button", { name: "Set up another quiz", exact: true })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("dark-dialog.png"),
    fullPage: true,
    animations: "disabled",
  });
  await page.getByRole("button", { name: "Keep this quiz" }).click();

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
  expect(errors).toEqual([]);
});

test("theme switches immediately without transitions", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const themeSwitch = page.getByRole("switch", { name: "Dark mode" });
  await themeSwitch.click();
  await expect(themeSwitch).toBeChecked();
  const duration = await page
    .getByRole("button", { name: "Mixed", exact: true })
    .evaluate((element) =>
      parseFloat(getComputedStyle(element).transitionDuration),
    );
  expect(duration).toBeLessThan(0.001);
  const thumbDuration = await page
    .locator('[data-slot="switch-thumb"]')
    .evaluate((element) =>
      parseFloat(getComputedStyle(element).transitionDuration),
    );
  expect(thumbDuration).toBe(0);
});
