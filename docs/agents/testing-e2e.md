# When to add E2E vs unit tests

## Three levels

- Unit: business rules, without the page.
- Page integration (`*.integration.test.tsx`): only wiring between several components.
- E2E: user journeys, not variants.

## Unit (Vitest / jsdom)

- Debounce timing, Zod validation, field mappers, pure preview formatting
- Component behavior with mocked `saveCv` / TipTap stand-ins (see `testing-autosave.md`)

## E2E (Playwright, `e2e/`)

- Flows unit tests cannot prove: IndexedDB persist across navigations, sidebar portal wiring, preview lag after real blur/flush
- One happy-path tracer per shipped list mutation or editor section; prefer role/label + English UI copy
- Do **not** re-assert debounce ms or Zod edge cases in E2E
- Canadian preview is a React PDF iframe — assert the shell (`data-react-pdf-preview` + iframe) and sidebar/persist values; PDF text layout belongs in unit tests (`ReactPdfCanadianDocument`)
- Headless Chromium also downloads the PDF preview: filter `waitForEvent("download")` by filename
- Lefthook pre-commit runs `pnpm test:e2e` when staged files match `src/**` or `e2e/**`

## Checking the rendered PDF by hand

Headless Chromium shows the preview iframe as a blank panel. To see the real output, run a throwaway Playwright script against `pnpm dev`: wait for `[data-cv-preview] iframe`, `fetch` its `blob:` `src` (drop the `#` fragment) inside `page.evaluate`, write the bytes to a `.pdf` file outside the repo, and read that file.
