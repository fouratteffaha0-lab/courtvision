import { expect, test } from "@playwright/test";

test("signed-out visitors are sent to the login screen", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/login$/);
  await expect(
    page.getByRole("heading", { name: /back in the game/i }),
  ).toBeVisible();
});

test("test coach can sign in and reach the dashboard", async ({ page }) => {
  await page.goto("/login");

  await page.getByLabel("Email address").fill("test@courtvision.app");
  await page.getByLabel("Password").fill("test1234");
  await page.getByRole("button", { name: /sign in/i }).click();

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
