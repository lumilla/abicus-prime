import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Backspace inside empty () deletes both brackets (keyboard)", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.focus();
	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("()");

	await page.keyboard.press("Backspace");
	expect(await input.inputValue()).toBe("");
});

test("Keypad delete inside empty () deletes both brackets", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.focus();
	await page.getByRole("button", { name: "(", exact: true }).click();
	expect(await input.inputValue()).toBe("()");

	await page.getByRole("button", { name: "⌫", exact: true }).click();
	expect(await input.inputValue()).toBe("");
});

test("Backspace inside non-empty brackets deletes only the preceding character", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("(5)");
	await input.focus();
	await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));

	await page.keyboard.press("Backspace");
	expect(await input.inputValue()).toBe("()");

	await page.keyboard.press("Backspace");
	expect(await input.inputValue()).toBe("");
});

test("Backspace inside nested empty brackets removes inner pair then outer pair", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("(())");
	await input.focus();
	await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));

	await page.keyboard.press("Backspace");
	expect(await input.inputValue()).toBe("()");

	await page.waitForFunction(() => {
		const el = document.querySelector("input");
		return el?.selectionStart === 1 && el?.selectionEnd === 1;
	});

	await page.keyboard.press("Backspace");
	expect(await input.inputValue()).toBe("");
});
