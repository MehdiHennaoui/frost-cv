# 01: A deleted CV stays selected in the Library

**What to build:** The Library selection only holds CVs that are still in the Library. Today a selected CV stays selected after it is gone, so the actions act on a CV that no longer exists.

**Blocked by:** None (can start immediately).

**Status:** ready-for-agent

## Reproduce

Reproduced in Chromium with Playwright on `main` (code of `43b98e0`).

1. Create two CVs, `Alpha` and `Beta`.
2. Select `Alpha`, then delete it and confirm.

| Observed | Expected |
| --- | --- |
| No checkbox is checked | Same |
| "Export selected" is enabled | Disabled |
| "Clear selection" is shown | "Select all" |
| "Export selected" downloads `{ "schemaVersion": 1, "cvs": [] }` | Nothing to export |

The downloaded file holds no CV, and Library import rejects it (`libraryImport.empty`), so a user could take it for a backup.

## Cause

`selectedIds` in `CvListPage` is never pruned when `cvs` changes. The bug predates ticket 07, which kept the same selection logic.

From reading the code, not reproduced: a Library import in `replace` mode gives every CV a new id, so earlier selections would stay the same way.

## Acceptance criteria

- [ ] A failing test reproduces the delete scenario before the fix
- [ ] After a selected CV is deleted, "Export selected" is disabled when no other CV is selected
- [ ] The "Select all" / "Clear selection" label matches the checked boxes
- [ ] After a Library import in `replace` mode, no earlier selection remains
- [ ] Other selected CVs stay selected after one is deleted
