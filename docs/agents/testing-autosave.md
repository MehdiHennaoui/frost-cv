# Testing debounced autosave (editor forms)

Test autosave rules without the page: extend the harness in `src/pages/cv-editor/model/form/use-editor-form-autosave.test.tsx`.

## What to mock

- Mock the persist function (`saveCv` / repository), not Dexie, when testing debounce/flush timing.
- Mock TipTap (`RichTextEditor`) with a plain `<textarea>` so jsdom does not hang on editor boot.

## Fake timers

- Call `vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval"] })` **after** any real async setup (e.g. seeding the DB). A synchronous `render` can come before or after.
- Leave Promises / microtasks real so mocked `save` can resolve.
- Avoid `waitFor` under full fake timers (polling never advances). Prefer `advanceTimersByTimeAsync` then assert, or wrap flush in `act`.

## Assertions

- Debounce: change → advance 999ms → save not called; advance 1ms → latest value stored.
- Blur flush: change → `act(() => blur)` → save called without waiting the full debounce (focus staying inside the form keeps the debounce).
