# 03: Experiences end to end

**What to build:** Experiences follows the Languages model, so adding a field to it touches fewer files.

**Blocked by:** 02

**Status:** resolved

- [x] Experiences has its editor, preview part, Go to targets and data under one name in both segments
- [x] It uses the shared Entry logic and controls, and its type is inferred from the schema
- [x] Marking an experience as current still clears its end month, on screen and in the saved CV
- [x] Date range labels and month errors are unchanged
- [x] The number of files needed to add an Experiences field is recorded in this ticket, and is lower than 6 without tests
- [x] Pure moves are in their own commit
- [x] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [x] Existing assertions are unchanged, and lint, typecheck and tests pass

## Files to add an Experiences field

5 without tests, down from 6:

1. `src/entities/cv/model/cv-content-schema.ts` (the type and the empty value are derived from it)
2. `src/pages/cv-editor/ui/experiences/experiences-editor.tsx`
3. `src/pages/cv-editor/ui/experiences/experiences-preview.tsx`
4. `src/shared/i18n/locales/en.ts`
5. `src/shared/i18n/locales/fr.ts`

A field that must also show in the Entry scan label (Editor header and Go to) adds `model/experiences/experience-fields.ts`, so 6.
