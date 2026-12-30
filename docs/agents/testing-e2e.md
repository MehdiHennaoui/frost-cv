# Which test to write

Tests assert behavior, not implementation. Litmus test: if the code is rewritten with the same result, the test still passes.

## Unit (Vitest / jsdom)

- Business rules, without the page: debounce timing, Zod validation, field mappers, pure preview formatting
- Component behavior with mocked `saveCv` / TipTap stand-ins (see `testing-autosave.md`)

## Page integration (`*.integration.test.tsx`)

- Only wiring between components that depends on timing, or on states a real browser cannot reliably provoke

## E2E (Playwright, `e2e/`)

- User journeys, not variants: one happy path per shipped editor section and list mutation; prefer role/label + English UI copy
- What needs the real app: IndexedDB persist across navigations, sidebar portal wiring, preview lag after real blur/flush
- Do **not** re-assert debounce ms or Zod edge cases in E2E
- Canadian preview is a React PDF iframe — assert the shell (`data-react-pdf-preview` + iframe) and sidebar/persist values; PDF text layout belongs in unit tests (`ReactPdfCanadianDocument`)
- Headless Chromium also downloads the PDF preview: filter `waitForEvent("download")` by filename
- Lefthook pre-commit runs `pnpm test:e2e` when staged files match `src/**` or `e2e/**`

## Checking the rendered PDF by hand

Headless Chromium shows the preview iframe as a blank panel. To see the real output, run a throwaway Playwright script against `pnpm dev`: wait for `[data-cv-preview] iframe`, `fetch` its `blob:` `src` (drop the `#` fragment) inside `page.evaluate`, write the bytes to a `.pdf` file outside the repo, and read that file.
