import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Clicking n√ without selection inserts empty template with caret before semicolon", async ({ page }) => {
	const input = page.getByRole("textbox");
	await page.getByRole("button", { name: "n√", exact: true }).click();
	expect(await input.inputValue()).toBe("√( ; )");

	await page.waitForFunction(() => {
		const el = document.querySelector("input");
		return el?.selectionStart === 2 && el?.selectionEnd === 2;
	});

	await page.keyboard.type("8");
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("ArrowRight");
	await page.keyboard.press("ArrowRight");
	await page.keyboard.type("3");
	await page.keyboard.press("Enter");

	expect(await input.inputValue()).toBe("√(8 ; 3)");
	await expect(page.getByRole("status")).toHaveText("2");
});
