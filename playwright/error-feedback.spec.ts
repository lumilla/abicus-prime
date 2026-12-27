import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
	await page.goto("/");
});

test("Highlights offending character on unknown token and shows verbose error", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 + 2ö3");
	await page.keyboard.press("Enter");

	const alert = page.getByRole("alert");
	await expect(alert).toBeVisible();
	await expect(alert).toHaveText("Tuntematon merkki / Okänt tecken");

	const selection = await input.evaluate((el: HTMLInputElement) => [el.selectionStart, el.selectionEnd]);
	expect(selection).toEqual([5, 6]);
});

test("Shows verbose message for missing closing bracket without truncating", async ({ page }) => {
	await page.getByRole("textbox").fill("(1 + 2");
	await page.keyboard.press("Enter");

	const alert = page.getByRole("alert");
	await expect(alert).toBeVisible();
	await expect(alert).toHaveText("Sulkeva sulku puuttuu / Avslutande parentes saknas");

	const fits = await alert.locator("span").evaluate(el => el.scrollWidth <= el.clientWidth);
	expect(fits).toBe(true);
});

test("Shows verbose messages for infinity and undefined math errors", async ({ page }) => {
	const input = page.getByRole("textbox");
	await input.fill("1 / 0");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("alert")).toHaveText("Tulos on ääretön / Resultatet är oändligt");

	await input.fill("sqrt(-1)");
	await page.keyboard.press("Enter");
	await expect(page.getByRole("alert")).toHaveText("Määrittelemätön arvo / Odefinierat värde");
});
