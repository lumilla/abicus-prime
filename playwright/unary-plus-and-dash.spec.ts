import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Evaluates leading and parenthesised unary plus", async ({ page }) => {
	await page.getByRole("textbox").fill("+5 + (+3)");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("+5 + (+3)");
	await expect(page.getByRole("status")).toHaveText("8");
});

test("Accepts en-dash as subtraction operator", async ({ page }) => {
	await page.getByRole("textbox").fill("10 – 3");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("10 − 3");
	await expect(page.getByRole("status")).toHaveText("7");
});

test("Still rejects consecutive plus operators", async ({ page }) => {
	await page.getByRole("textbox").fill("10 + + 10");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toBeHidden();
});
