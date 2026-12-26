import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Evaluates scientific notation input", async ({ page }) => {
	await page.getByRole("textbox").fill("1,5e+25 * 2");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("1,5e+25 × 2");
	await expect(page.getByRole("status")).toHaveText("3e+25");
});

test("Can re-evaluate Abicus's own scientific notation output", async ({ page }) => {
	await page.getByRole("textbox").fill("1 / 10000000");
	await page.keyboard.press("Enter");
	const output = await page.getByRole("status").textContent();
	expect(output).toBe("1e-7");

	await page.getByRole("textbox").fill(`${output} * 5`);
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("5e-7");
});

test("Preserves Euler's constant e when not followed by an exponent", async ({ page }) => {
	await page.getByRole("textbox").fill("e + 1");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("3,71828182845904523536");
});
