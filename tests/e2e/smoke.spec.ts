import { expect, test } from "@playwright/test";

async function login(page: import("@playwright/test").Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).not.toHaveURL(/\/login$/);
}

async function check(page: import("@playwright/test").Page, path: string) {
  const errors: string[] = [];
  const handler = (error: Error) => errors.push(error.message);
  page.on("pageerror", handler);
  const response = await page.goto(path);
  await page.waitForLoadState("domcontentloaded");
  expect(response?.status(), `${path} status`).toBeLessThan(400);
  const body = await page.locator("body").innerText();
  expect(body, `${path} app error`).not.toContain("Application error");
  expect(errors, `${path} page errors`).toEqual([]);
  page.off("pageerror", handler);
}

test("coach pages render", async ({ page }) => {
  await login(page, "test@courtvision.app", "test1234");

  for (const path of [
    "/dashboard",
    "/players",
    "/training",
    "/training?view=list",
    "/matches",
    "/reports",
  ]) {
    await check(page, path);
  }

  await page.goto("/players");
  const playerHref = await page.locator('a[href^="/players/"]').first().getAttribute("href");
  if (playerHref) await check(page, playerHref);

  await page.goto("/matches");
  const matchHref = await page.locator('a[href^="/matches/"]').first().getAttribute("href");
  if (matchHref) await check(page, matchHref);

  await page.goto("/training?view=list");
  const sessionHref = await page.locator('a[href*="/attendance"]').first().getAttribute("href");
  if (sessionHref) await check(page, sessionHref);
});

test("player pages render", async ({ page }) => {
  await login(page, "lucas.moreau@lycee-carnot.fr", "courtvision");

  for (const path of ["/me", "/me/schedule", "/me/profile"]) {
    await check(page, path);
  }
});
