import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Ctrl+Z restores expression cleared with C and Ctrl+Y redoes", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("123 + 456");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("579");

	await page.getByRole("button", { name: "C", exact: true }).click();
	expect(await input.inputValue()).toBe("");

	await page.keyboard.press("Control+z");
	expect(await input.inputValue()).toBe("123 + 456");

	await page.keyboard.press("Control+y");
	expect(await input.inputValue()).toBe("");
});

test("Ctrl+Z undoes keypad button insertions", async ({ page }) => {
	const input = page.getByRole("textbox");
	await page.getByRole("button", { name: "5", exact: true }).click();
	await page.getByRole("button", { name: "+", exact: true }).click();
	await page.getByRole("button", { name: "3", exact: true }).click();
	expect(await input.inputValue()).toBe("5+3");

	await page.keyboard.press("Control+z");
	expect(await input.inputValue()).toBe("5+");

	await page.keyboard.press("Control+Shift+Z");
	expect(await input.inputValue()).toBe("5+3");
});
