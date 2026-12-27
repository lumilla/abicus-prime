import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Shows M indicator when independent memory is non-zero and hides after AC", async ({ page }) => {
	const indicator = page.getByTestId("memory-indicator");
	await expect(indicator).toHaveCount(0);

	await page.getByRole("textbox").fill("5*5");
	await page.getByRole("button", { name: "Min" }).click();

	await expect(indicator).toBeVisible();
	await expect(indicator).toHaveText("M");
	await expect(indicator).toHaveAttribute("title", "M = 25");

	await page.getByRole("button", { name: "C", exact: true }).click();
	await expect(indicator).toBeVisible();

	await page.getByRole("button", { name: "AC", exact: true }).click();
	await expect(indicator).toHaveCount(0);
});
