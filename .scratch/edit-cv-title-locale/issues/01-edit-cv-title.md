# 01: Edit the CV title in the editor

**What to build:** At the very top of the CV editor sidebar, above Identity, a dedicated card lets the user change the CV title. It saves through the existing editor autosave. Downloads are named after the CV title instead of identity fields.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] A "CV title" / "Titre du CV" card with one text input sits above Identity
- [x] The card is not a Section: not reorderable, listed first in Go to, not drawn in the CV preview pages
- [x] A title change autosaves like other fields (about 1s after typing, and when leaving the editor), trimmed on save
- [x] An empty or whitespace-only title shows a required error under the field and blocks the whole save, like any other invalid field
- [x] After a save, the page header shows the new title without a reload, and so does the Library list
- [x] Replacing the CV from a JSON import updates the title input
- [x] The single-CV JSON export is named `<title slug>.json` (editor and Library list): lowercase ASCII, no accents or special characters, no CV locale suffix. `CV Québec 2026` gives `cv-quebec-2026.json`
- [x] A title with no usable character falls back to `frost-cv`
- [x] The PDF document metadata title uses the same slug
- [x] The Library export filename stays `frost-cv-library.json`

## Notes

- The PDF is downloaded from the viewer toolbar, so the browser picks the final filename. Only the metadata title is ours. No separate PDF download button.
- The editor form currently holds content only; the title lives on the CV itself, beside the content.
- Renaming from the Library list is out of scope. Duplicate titles stay allowed.
