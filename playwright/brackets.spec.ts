import { test, expect, Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

async function setCursor(page: Page, pos: number) {
	const handle = page.getByRole("textbox");
	await handle.focus();
	await handle.evaluate((el: HTMLInputElement, p: number) => {
		el.setSelectionRange(p, p);
	}, pos);
}

test("Auto-closes '(' when parentheses are balanced", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.focus();
	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("()");
});

test("Does not auto-insert ')' when an unmatched ')' already exists after cursor (keyboard)", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 + 2)");
	await setCursor(page, 0);
	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("(1 + 2)");
});

test("Does not auto-insert ')' when an unmatched ')' already exists after cursor (on-screen keypad)", async ({
	page,
}) => {
	const input = page.getByRole("textbox");
	await input.fill("1 + 2)");
	await setCursor(page, 0);
	await page.getByRole("button", { name: "(", exact: true }).click();
	expect(await input.inputValue()).toBe("(1 + 2)");
});

test("Resumes auto-closing once parentheses become balanced", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 + 2))");
	await setCursor(page, 0);

	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("(1 + 2))");

	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("((1 + 2))");

	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("((()1 + 2))");
});

test("Still auto-closes '(' inside already balanced parentheses", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("(1 + 2)");
	await setCursor(page, 5);
	await page.keyboard.press("(");
	expect(await input.inputValue()).toBe("(1 + ()2)");
});
