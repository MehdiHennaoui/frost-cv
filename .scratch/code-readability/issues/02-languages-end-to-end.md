# 02: Languages end to end

**What to build:** Languages, the simplest Section with Entries, becomes the model for the others. A reader finds its editor, its part of the CV preview, its Go to targets and its data under one name.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Languages has one concern folder with the same name in both editor segments
- [ ] The Language entry type is inferred from the CV content schema and exported by the CV entity
- [ ] `useSectionEntries` gives the Entries and the add, move and remove actions on the existing form
- [ ] `EntryActions` holds delete with its confirmation, position and drag, with labels given by the Section
- [ ] Languages keeps its own display in plain JSX. Neither shared part has an option that names a Section
- [ ] The preview document and the Go to list use what Languages provides instead of holding its details
- [ ] Older stored CVs with missing Language entry fields still open
- [ ] Pure moves are in their own commit
- [ ] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [ ] Existing assertions are unchanged, and lint, typecheck and tests pass
- [ ] The user has approved this pattern in review before it is applied to other Sections
