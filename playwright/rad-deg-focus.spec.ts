import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Clicking Rad/Deg keeps keyboard focus on the input box", async ({ page }) => {
	const input = page.getByRole("textbox");
	await expect(input).toBeFocused();

	await page.getByRole("button", { name: "Rad", exact: true }).click();
	await expect(input).toBeFocused();

	await page.keyboard.type("2+3");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("status")).toHaveText("5");

	await page.getByRole("button", { name: "Deg", exact: true }).click();
	await expect(input).toBeFocused();
});
