import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Highlights matching keypad button while physical key is held", async ({ page }) => {
	const btn5 = page.getByRole("button", { name: "5", exact: true });
	await expect(btn5).not.toHaveAttribute("data-pressed", "true");

	await page.keyboard.down("5");
	await expect(btn5).toHaveAttribute("data-pressed", "true");

	await page.keyboard.up("5");
	await expect(btn5).not.toHaveAttribute("data-pressed", "true");
});

test("Highlights operator and equals keys for matching keyboard shortcuts", async ({ page }) => {
	const mulBtn = page.getByRole("button", { name: "×", exact: true });
	await page.keyboard.down("*");
	await expect(mulBtn).toHaveAttribute("data-pressed", "true");
	await page.keyboard.up("*");
	await expect(mulBtn).not.toHaveAttribute("data-pressed", "true");

	const eqBtn = page.getByRole("button", { name: "=", exact: true });
	await page.keyboard.down("Enter");
	await expect(eqBtn).toHaveAttribute("data-pressed", "true");
	await page.keyboard.up("Enter");
	await expect(eqBtn).not.toHaveAttribute("data-pressed", "true");
});

test("Does not highlight keys when Ctrl modifier is held", async ({ page }) => {
	const btnE = page.getByRole("button", { name: "e", exact: true });
	await page.keyboard.down("Control");
	await page.keyboard.down("e");
	await expect(btnE).not.toHaveAttribute("data-pressed", "true");
	await page.keyboard.up("e");
	await page.keyboard.up("Control");
});
