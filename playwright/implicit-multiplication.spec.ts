import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Evaluates implicit multiplication and shows explicit × when prettified", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("2(3+4)");
	await page.keyboard.press("Enter");
	expect(await input.inputValue()).toBe("2 × (3 + 4)");
	await expect(page.getByRole("status")).toHaveText("14");

	await input.fill("(1+2)(3+4)");
	await page.keyboard.press("Enter");
	expect(await input.inputValue()).toBe("(1 + 2) × (3 + 4)");
	await expect(page.getByRole("status")).toHaveText("21");

	await input.fill("2sin(30)");
	await page.keyboard.press("Enter");
	expect(await input.inputValue()).toBe("2 × sin(30)");
	await expect(page.getByRole("status")).toHaveText("1");
});

test("Still rejects adjacent numbers with no operator", async ({ page }) => {
	await page.getByRole("textbox").fill("2 3");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toBeHidden();
});
