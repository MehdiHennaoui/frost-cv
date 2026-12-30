# 02: Languages end to end

**What to build:** Languages, the simplest Section with Entries, becomes the model for the others. A reader finds its editor, its part of the CV preview, its Go to targets and its data under one name.

**Blocked by:** 01

**Status:** ready-for-human

- [x] Languages has one concern folder with the same name in both editor segments
- [x] The Language entry type is inferred from the CV content schema and exported by the CV entity
- [x] `useSectionEntries` gives the Entries and the add, move and remove actions on the existing form
- [x] `EntryActions` holds delete with its confirmation, position and drag, with labels given by the Section
- [x] Languages keeps its own display in plain JSX. Neither shared part has an option that names a Section
- [x] The preview document and the Go to list use what Languages provides instead of holding its details
- [x] Older stored CVs with missing Language entry fields still open
- [x] Pure moves are in their own commit
- [x] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [x] Existing assertions are unchanged, and lint, typecheck and tests pass
- [ ] The user has approved this pattern in review before it is applied to other Sections
