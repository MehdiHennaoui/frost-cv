# 06: Assemble the editor page

**What to build:** Opening the editor page shows what the editor contains: its sidebar, its Sections, the CV preview and the replace import.

**Blocked by:** 03, 04, 05

**Status:** resolved

- [x] The page file starts with the page and only assembles named parts
- [x] The sidebar and the ordered list of Sections have their own files, with names that say what they do
- [x] Props that only pass through a component are removed where the provider order allows it
- [x] Export, replace import and Section reorder work as before
- [x] Pure moves are in their own commit
- [x] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [x] Existing assertions are unchanged, and lint, typecheck and tests pass
