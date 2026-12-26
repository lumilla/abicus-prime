import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Evaluates Linux dead-key superscript exponents", async ({ page }) => {
	await page.getByRole("textbox").fill("2² + 3³");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("2 ^ 2 + 3 ^ 3");
	await expect(page.getByRole("status")).toHaveText("31");
});

test("Evaluates negative and multi-digit superscript exponents", async ({ page }) => {
	await page.getByRole("textbox").fill("10⁻⁶ * 2¹⁰");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("10 ^ −6 × 2 ^ 10");
	await expect(page.getByRole("status")).toHaveText("0,001024");
});

test("Groups compound superscript exponents", async ({ page }) => {
	await page.getByRole("textbox").fill("2²⁺³");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("2 ^ (2 + 3)");
	await expect(page.getByRole("status")).toHaveText("32");
});

test("Rejects standalone superscript without a base", async ({ page }) => {
	await page.getByRole("textbox").fill("²");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toBeHidden();
});
