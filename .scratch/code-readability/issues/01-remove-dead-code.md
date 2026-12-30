# 01: Remove dead code

**What to build:** A reviewer reads only code the app runs. Helpers left over from before the single editor form, called only by their tests, are gone.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

- [ ] The 15 exported Section helpers without a caller in the app are removed, each confirmed by a search first: the "with", "equal" and "valid date range" helpers of Experiences, Education, Languages and Identity, and the update, remove and equality helpers of Custom Sections
- [ ] Lower-level helpers and constants left without a caller in the app are removed too. Helpers the "add Custom Section" action uses stay
- [ ] The unused shadcn tabs component is removed
- [ ] A test whose behavior still exists in the app keeps its scenario and expected result, and runs through the code the app uses
- [ ] Tests with no equivalent in the app are listed for the user, and removed only after they agree
- [ ] Still covered: a current experience clears its end month, an end month before the start is invalid, and saving one Section keeps the others
- [ ] The database helpers that tests use for setup stay
- [ ] Lint, typecheck and tests pass
