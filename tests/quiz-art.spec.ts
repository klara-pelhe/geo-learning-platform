import { expect, test } from "@playwright/test";

test("question text fades on navigation only when motion is enabled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: "AI in Practice", exact: true }).click();
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  const dialog = page.getByRole("dialog");
  const heading = dialog.getByRole("heading", { level: 3 });
  const answer = dialog.locator(".answer-text").first();
  await expect(heading).toHaveCSS("transition-duration", "0.2s");
  await expect(answer).toHaveCSS("transition-duration", "0.2s");
  await dialog.getByRole("radio").first().check();
  await dialog.getByRole("button", { name: "Check answer" }).click();
  await dialog.evaluate((element) => {
    element.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.target instanceof HTMLHeadingElement &&
        event.propertyName === "opacity"
      )
        element.setAttribute("data-heading-faded", "true");
    });
  });
  await dialog.getByRole("button", { name: "Next question" }).click();
  await expect(dialog).toHaveAttribute("data-heading-faded", "true");
  await expect(heading).toBeFocused();
  await expect(heading).toHaveCSS("opacity", "1");
  await dialog.getByRole("button", { name: "Pause motion" }).click();
  await expect(heading).toHaveCSS("transition-duration", "0s");
  await expect(answer).toHaveCSS("transition-duration", "0s");
  await dialog.getByRole("button", { name: "Play motion" }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(heading).not.toHaveCSS("transition-duration", "0.2s");
});

test("sidebar stays near the left edge while the learning area centers on wide screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [800, 1280, 1440, 1920, 2440, 3440]) {
    await page.setViewportSize({ width, height: 960 });
    const sidebar = await page.locator(".sidebar").boundingBox();
    expect(sidebar!.x).toBe(width >= 2440 ? 32 : 0);
    for (const selector of [".topbar", ".hero", ".quiz-topic-options"]) {
      const box = await page.locator(selector).boundingBox();
      const gap = box!.x - sidebar!.x - sidebar!.width;
      expect(gap).toBeGreaterThanOrEqual(20);
      expect(box!.x + box!.width).toBeLessThan(width);
      if (width >= 2440) {
        expect(box!.x + box!.width / 2).toBeCloseTo(width / 2, 1);
        expect(box!.width).toBeGreaterThan(1200);
      }
    }
    expect(sidebar!.width).toBeLessThanOrEqual(360);
  }
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  const dialog = await page.getByRole("dialog").boundingBox();
  const workspace = await page.locator(".workspace").boundingBox();
  expect(dialog!.x).toBe(workspace!.x);
  expect(dialog!.width).toBe(workspace!.width);
});

test("motion respects the device preference and stays paused across quiz screens", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const play = page.getByRole("button", { name: "Play motion" });
  await expect(play).toBeVisible();
  await play.click();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.getByRole("button", { name: "SEO", exact: true }).click();
  await expect(page.locator(".course-status")).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("status")).toContainText("Beginner · SEO");
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeInViewport({ ratio: 0.99 });
  await expect(
    dialog.getByRole("button", { name: "Play motion" }),
  ).toBeVisible();
  await expect(page.locator(".course-status")).toContainText(
    "Question 01 / 15",
  );
  await expect(page.locator(".scenery")).toBeInViewport();
  await dialog.getByRole("button", { name: "Close quiz" }).click();
  await expect(dialog).toBeHidden();
  await expect(play).toBeVisible();
});
