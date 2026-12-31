import { expect, test, type Page } from "@playwright/test";

async function openChat(page: Page) {
  const toggle = page.getByRole("button", { name: /Open chat assistant|Close chat assistant/ });
  const dialog = page.getByRole("dialog", { name: "NZVEDAZ chat assistant" });

  await expect(async () => {
    await toggle.click();
    await expect(dialog).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15000 });

  return dialog;
}

test.describe("chat assistant", () => {
  test("opens and closes from the homepage", async ({ page }) => {
    await page.goto("/");
    await openChat(page);
    await expect(page.getByRole("button", { name: "What is blockchain?" })).toBeVisible();
    await page.getByRole("button", { name: "Close chat assistant" }).click();
    await expect(page.getByRole("dialog", { name: "NZVEDAZ chat assistant" })).toBeHidden();
  });

  test("fits a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const dialog = await openChat(page);
    const box = await dialog.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  });
});
