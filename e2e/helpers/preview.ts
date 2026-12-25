import { expect, type Locator, type Page } from "@playwright/test";

/** Preview is a React PDF iframe — assert the shell, not DOM text inside the PDF. */
export async function expectReactPdfPreview(page: Page) {
	const preview = page.getByLabel("Canadian CV preview");
	await expect(preview).toBeVisible();
	await expect(preview).toHaveAttribute("data-react-pdf-preview");
	await expect(preview.locator("iframe")).toBeVisible({ timeout: 15_000 });
}

/** Expand the last collapsed list entry in the sidebar (or a section scope). */
export async function expandLastEntry(scope: Page | Locator) {
	await scope.getByRole("button", { name: "Expand entry" }).last().click();
}

/** Wait until smooth scrolling in the sidebar scroll container has stopped. */
export async function waitForSidebarScrollSettle(sidebar: Locator) {
	await sidebar
		.locator(".overflow-y-auto")
		.first()
		.evaluate(
			(scroller) =>
				new Promise<void>((resolve) => {
					let lastTop = scroller.scrollTop;
					let stableFrames = 0;
					function check() {
						if (scroller.scrollTop === lastTop) {
							stableFrames += 1;
						} else {
							lastTop = scroller.scrollTop;
							stableFrames = 0;
						}
						if (stableFrames >= 5) {
							resolve();
							return;
						}
						requestAnimationFrame(check);
					}
					requestAnimationFrame(check);
				}),
		);
}

/** Leave the focused field so form-leave flush runs, then wait for IndexedDB persist. */
export async function flushEditorPersist(page: Page) {
	await page.evaluate(() => {
		const active = document.activeElement;
		if (active instanceof HTMLElement) {
			active.blur();
		}
	});
	const saving = page.getByText("Saving CV…");
	// Debounce may already have persisted before leave-flush runs.
	const appeared = await saving
		.waitFor({ state: "visible", timeout: 2000 })
		.then(() => true)
		.catch(() => false);
	if (appeared) {
		await expect(saving).toHaveCount(0);
	}
}

export async function reloadEditor(page: Page) {
	await page.reload();
	await expect(page.getByRole("heading", { name: "Loading CV…" })).toHaveCount(
		0,
		{ timeout: 15_000 },
	);
	await expectReactPdfPreview(page);
}

export function sidebarSectionTitles(sidebar: Locator) {
	return sidebar.locator(
		"[data-slot=card] > [data-slot=card-header] [data-slot=card-title]",
	);
}
