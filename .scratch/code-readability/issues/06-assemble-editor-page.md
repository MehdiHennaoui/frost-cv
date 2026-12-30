# 06: Assemble the editor page

**What to build:** Opening the editor page shows what the editor contains: its sidebar, its Sections, the CV preview and the replace import.

**Blocked by:** 03, 04, 05

**Status:** ready-for-agent

- [ ] The page file starts with the page and only assembles named parts
- [ ] The sidebar and the ordered list of Sections have their own files, with names that say what they do
- [ ] Props that only pass through a component are removed where the provider order allows it
- [ ] Export, replace import and Section reorder work as before
- [ ] Pure moves are in their own commit
- [ ] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [ ] Existing assertions are unchanged, and lint, typecheck and tests pass
