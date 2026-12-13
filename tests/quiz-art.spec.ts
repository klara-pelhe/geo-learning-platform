import { expect, test } from "@playwright/test";

test("quiz and sidebar share a centered desktop layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const width of [800, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 960 });
    const shell = await page.locator(".app-shell").boundingBox();
    const sidebar = await page.locator(".sidebar").boundingBox();
    expect(shell!.width).toBeCloseTo(Math.min(width * 0.96, 1440), 1);
    expect(shell!.x).toBeCloseTo((width - shell!.width) / 2, 1);
    expect(sidebar!.x).toBeCloseTo(shell!.x, 1);
    for (const selector of [".topbar", ".hero", ".quiz-topic-options"]) {
      const box = await page.locator(selector).boundingBox();
      expect(width - box!.x - box!.width).toBeCloseTo(sidebar!.x, 1);
    }
    expect(sidebar!.width).toBeLessThanOrEqual(360);
  }
  await page.getByRole("button", { name: "Start quiz", exact: true }).click();
  const dialog = await page.getByRole("dialog").boundingBox();
  const sidebar = await page.locator(".sidebar").boundingBox();
  expect(dialog!.x).toBe(sidebar!.x + sidebar!.width);
  expect(dialog!.x + dialog!.width).toBe(1920 - sidebar!.x);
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
