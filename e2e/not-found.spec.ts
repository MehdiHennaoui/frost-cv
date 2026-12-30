import { expect, test } from "@playwright/test";

test("an unknown URL shows the not-found page with a way home", async ({
	page,
}) => {
	await page.goto("/nope");

	await expect(
		page.getByRole("heading", { level: 1, name: "Page not found" }),
	).toBeVisible();
	await expect(
		page.getByRole("heading", { name: "We can't find this page" }),
	).toBeVisible();

	// A click before hydration would reload the page instead of routing.
	await page.waitForLoadState("networkidle");
	await page.getByRole("link", { name: "Back to home" }).click();

	await expect(page).toHaveURL(/\/cvs\/?$/);
	await expect(page.getByRole("heading", { name: "Your CVs" })).toBeVisible();
});
