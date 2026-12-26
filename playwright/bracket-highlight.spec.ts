import { test, expect, Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

async function setCaret(page: Page, pos: number) {
	const input = page.getByRole("textbox");
	await input.focus();
	await input.evaluate((el: HTMLInputElement, p: number) => {
		el.setSelectionRange(p, p);
	}, pos);
}

test("Highlights matching outer and inner parentheses adjacent to caret", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("((1 + 2) + 3)");

	await setCaret(page, 2);
	const marks = page.getByTestId("bracket-highlight").locator("mark");
	await expect(marks).toHaveCount(2);
	await expect(marks.nth(0)).toHaveAttribute("data-bracket-idx", "1");
	await expect(marks.nth(1)).toHaveAttribute("data-bracket-idx", "7");

	await setCaret(page, 13);
	await expect(marks.nth(0)).toHaveAttribute("data-bracket-idx", "0");
	await expect(marks.nth(1)).toHaveAttribute("data-bracket-idx", "12");
});

test("Hides highlight when caret is not adjacent to a bracket or bracket is unmatched", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("(1 + 2)");

	await setCaret(page, 4);
	await expect(page.getByTestId("bracket-highlight")).toHaveCount(0);

	await input.fill("(1 + 2");
	await setCaret(page, 1);
	await expect(page.getByTestId("bracket-highlight")).toHaveCount(0);
});

test("Hides highlight when input loses focus", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("(1 + 2)");
	await setCaret(page, 1);
	await expect(page.getByTestId("bracket-highlight")).toBeVisible();

	await input.blur();
	await expect(page.getByTestId("bracket-highlight")).toHaveCount(0);
});
