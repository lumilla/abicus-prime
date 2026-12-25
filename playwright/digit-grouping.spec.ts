import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Renders large integer output with digit grouping", async ({ page }) => {
	await page.getByRole("textbox").fill("1000000");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("1\u00A0000\u00A0000");
	await expect(page.getByRole("status")).toHaveText("1\u00A0000\u00A0000");
});

test("Accepts space-grouped numeric input", async ({ page }) => {
	await page.getByRole("textbox").fill("1 000 000 + 250 000");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("1\u00A0000\u00A0000 + 250\u00A0000");
	await expect(page.getByRole("status")).toHaveText("1\u00A0250\u00A0000");
});

test("Accepts grouped decimal input and formats decimal output", async ({ page }) => {
	await page.getByRole("textbox").fill("0,000 001 * 2");
	await page.keyboard.press("Enter");
	expect(await page.getByRole("textbox").inputValue()).toBe("0,000\u00A0001 × 2");
	await expect(page.getByRole("status")).toHaveText("0,000\u00A0002");
});

test("Rejects accidentally space-separated numbers without an operator", async ({ page }) => {
	await page.getByRole("textbox").fill("2 3");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toBeHidden();
});

test("Max-length grouped output fits inside the result display without overflowing", async ({ page }) => {
	await page.getByRole("textbox").fill("1.23456789012345678901*10^25");
	await page.keyboard.press("Enter");
	const output = page.getByRole("status");
	await expect(output).toHaveText("1,234\u00A0567\u00A0890\u00A0123\u00A0456\u00A0789\u00A001e+25");

	const fits = await output.evaluate(el => {
		const parent = el.parentElement!;
		return el.getBoundingClientRect().right <= parent.getBoundingClientRect().right;
	});
	expect(fits).toBe(true);
});
