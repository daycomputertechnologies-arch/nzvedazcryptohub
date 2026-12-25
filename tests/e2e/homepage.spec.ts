import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.resolve(process.cwd(), "..", "tests", "screenshots");

test("homepage renders core sections and saves screenshot", async ({ page }, testInfo) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Understand Crypto. Navigate Blockchain. Build the Future.");
  await expect(page.getByRole("region", { name: /Live top 10 cryptocurrencies/i })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The NZVEDAZ Ecosystem" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Learn the Technology. Master the Market." })).toBeVisible();
  await expect(page.getByRole("heading", { name: "The Market at a Glance" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Latest Crypto News" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Economic Calendar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Crypto Bubbles" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Built for Community. Powered by Knowledge." })).toBeVisible();
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, `home-${testInfo.project.name}.png`), fullPage: true });
});

test("all placeholder routes respond", async ({ page }) => {
  test.setTimeout(60_000);
  for (const route of ["/ecosystem", "/education", "/intelligence", "/markets", "/news", "/calendar", "/learn", "/academy", "/bubbles", "/about", "/team", "/login", "/register"]) {
    const res = await page.goto(route);
    expect(res?.ok(), `${route} returned ${res?.status()}`).toBeTruthy();
  }
});

test("ticker pauses on hover and honours reduced motion", async ({ page }, testInfo) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const region = page.getByRole("region", { name: /Live top 10 cryptocurrencies/i });
  const track = region.getByTestId("ticker-track");
  test.skip((await track.count()) === 0, "ticker data unavailable");
  if (testInfo.project.name === "desktop") {
    await region.hover();
  } else {
    await region.getByRole("link").first().focus();
  }
  await expect.poll(() => track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "domcontentloaded" });
  const reducedTrack = page.getByRole("region", { name: /Live top 10 cryptocurrencies/i }).getByTestId("ticker-track");
  await expect.poll(() => reducedTrack.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("mobile menu opens and navigates", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile project only");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.locator("#mobile-nav")).toBeVisible();
  await page.locator("#mobile-nav").getByRole("link", { name: "Ecosystem" }).click();
  await expect(page).toHaveURL(/\/ecosystem$/);
});

test("homepage has no horizontal overflow", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
