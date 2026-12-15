import type { Page } from "@playwright/test";
import type { Question } from "../lib/quiz";
import { decodeChoices, isCompound } from "../lib/quiz-format";

export async function choose(page: Page, q: Question, wrong = false) {
  const mode = q.interaction;
  if (!isCompound(mode)) {
    const index = wrong ? (q.correct + 1) % q.options.length : q.correct;
    await page.getByRole("radio", { name: q.options[index], exact: true }).check();
    return;
  }
  const parts = decodeChoices(q.correct);
  if (wrong) {
    if (mode?.type === "multiple") parts[0] = q.options.findIndex((_, i) => !parts.includes(i));
    else parts.reverse();
  }
  for (const [i, index] of parts.entries()) {
    if (mode?.type === "match") await page.getByRole("combobox", {name: mode.labels[i]}).selectOption(String(index));
    if (mode?.type === "order") await page.locator(".quiz-compound button").filter({ hasText: q.options[index] }).click();
    if (mode?.type === "multiple") await page.getByRole("checkbox", {name: q.options[index], exact: true}).check();
  }
}
