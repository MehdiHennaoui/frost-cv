# 04: Education end to end

**What to build:** Education follows the Languages model, so the three Sections with Entries read the same way.

**Blocked by:** 02

**Status:** resolved

- [x] Education has its editor, preview part, Go to targets and data under one name in both segments
- [x] It uses the shared Entry logic and controls, and its type is inferred from the schema
- [x] Date logic shared with Experiences exists once
- [x] Date range labels and month errors are unchanged
- [x] Pure moves are in their own commit
- [x] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [x] Existing assertions are unchanged, and lint, typecheck and tests pass

## Exception: degree first

The user asked, during this ticket, for the order of the preview everywhere: degree, then school. This is a product change on top of the refactor, and it overrides two criteria above:

- "The editor behaves as before": the Entry header and the delete confirmation now lead with the degree, the degree field comes before the school field, and a new Entry focuses the degree.
- "Existing assertions are unchanged": the focus assertion now targets the degree.

Go to keeps its order from `main`, which already led with the degree. The preview is unchanged. Stored CVs are unchanged.

When squashing, describe only the final order: one intermediate commit on this branch put the school first in Go to, and a later one reverts it.
