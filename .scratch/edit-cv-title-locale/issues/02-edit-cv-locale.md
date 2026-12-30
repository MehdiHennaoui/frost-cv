# 02: Edit the CV locale in the editor

**What to build:** The user can change the CV locale of an existing CV from the editor. The CV title card becomes a "CV settings" card holding both the CV title and the CV locale.

**Blocked by:** 01 (resolved)

**Status:** resolved

- [x] The card above Identity has a "CV settings" / "Réglages du CV" header with an icon, styled like the other cards, with the CV title input and a CV locale select below it
- [x] The card is still not a Section: not reorderable and not drawn in the CV preview pages
- [x] The select is labelled "CV locale" / "Langue du CV"
- [x] A short line always visible under the select says: "Changes section headings and dates. Your text is not translated." (with its French translation)
- [x] Picking a CV locale autosaves like other fields, with no confirmation
- [x] After a save, the CV preview, the JSON export and the Library list use the new CV locale without a reload
- [x] Replacing the CV from a JSON import updates the select
- [x] The read-only "CV locale: en" line in the sidebar header is removed; the saving indicator stays
- [x] Go to shows "CV settings" first, with the card's icon, and two sub-lines, "CV title" and "CV locale", each leading to its field. The translation line does not appear in Go to

## Notes

- The CV locale belongs in the editor's single form (ADR-0005): a separate save could be overwritten by the next autosave.
- The stored CV already has `locale`, so no data change. Existing CVs stay compatible.
