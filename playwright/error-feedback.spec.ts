import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Highlights offending character on unknown token and announces error", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 + 2ö3");
	await page.keyboard.press("Enter");

	const alert = page.getByRole("alert");
	await expect(alert).toBeVisible();
	await expect(alert).toHaveText("?");

	const selection = await input.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]);
	expect(selection).toEqual([5, 6]);
});

test("Shows specific symbolic hint for missing closing bracket", async ({ page }) => {
	await page.getByRole("textbox").fill("(1 + 2");
	await page.keyboard.press("Enter");

	const alert = page.getByRole("alert");
	await expect(alert).toBeVisible();
	await expect(alert).toHaveText(")?");
});

test("Shows infinity and undefined hints for math errors", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 / 0");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("alert")).toHaveText("∞");

	await input.fill("sqrt(-1)");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("alert")).toHaveText("NaN");
});
