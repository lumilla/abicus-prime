import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("First Escape clears buffer while keeping memory; second Escape clears memory too", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("5*5");
	await page.getByRole("button", { name: "Min" }).click();
	await expect(page.getByRole("status")).toHaveText("25");

	await page.keyboard.press("Escape");
	expect(await input.inputValue()).toBe("");

	await input.fill("M + ANS");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("50");

	await page.keyboard.press("Escape");
	expect(await input.inputValue()).toBe("");
	await page.keyboard.press("Escape");

	await input.fill("M + ANS");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("0");
});
