# 03: Experiences end to end

**What to build:** Experiences follows the Languages model, so adding a field to it touches fewer files.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Experiences has its editor, preview part, Go to targets and data under one name in both segments
- [ ] It uses the shared Entry logic and controls, and its type is inferred from the schema
- [ ] Marking an experience as current still clears its end month, on screen and in the saved CV
- [ ] Date range labels and month errors are unchanged
- [ ] The number of files needed to add an Experiences field is recorded in this ticket, and is lower than 6 without tests
- [ ] Pure moves are in their own commit
- [ ] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [ ] Existing assertions are unchanged, and lint, typecheck and tests pass
