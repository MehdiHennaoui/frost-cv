# 05: Identity and Custom Sections

**What to build:** Identity and Custom Sections are organized like the other Sections, so every Section is found the same way.

**Blocked by:** 02

**Status:** ready-for-agent

- [ ] Identity and Custom Sections each have one concern folder with the same name in both segments
- [ ] Their types are inferred from the schema
- [ ] The empty Identity is defined once
- [ ] Each provides its part of the CV preview and its Go to targets
- [ ] Identity stays first and cannot be reordered. Adding or deleting a Custom Section still updates the Section order
- [ ] Pure moves are in their own commit
- [ ] The editor behaves as before: labels, DOM ids, focus after add, expand on hash, autosave and validation
- [ ] Existing assertions are unchanged, and lint, typecheck and tests pass
