# Code readability

Status: ready-for-agent

## Problem Statement

The code is hard to find your way around in, hard to read and hard to review. One Section of the CV editor is spread over many folders. The Experiences, Education and Languages forms repeat about half of their code. Each field is described several times. Some helpers are called only by their tests, yet look important in a review. Page files start with their smallest child, so the reader meets the page last. Coding agents pay the same price: they open more files, copy outdated patterns and can miss one of the copies.

## Solution

Everything about one Section sits together and reads from the general to the detail. What Sections share exists once. Pages only assemble parts whose names say what they do. Users of the app see no difference, and their stored CVs keep working.

## User Stories

1. As a maintainer, I want everything about a Section under one name, so that I know where to look.
2. As a maintainer, I want to understand a Section by opening its two folders, so that I do not have to search the whole editor.
3. As a maintainer, I want to add a field to a Section in few places, so that I do not forget one.
4. As a maintainer, I want to add a new Section with Entries by following an existing one, so that new Sections stay consistent.
5. As a maintainer, I want each CV field described once, so that its definitions cannot drift apart.
6. As a maintainer, I want the logic to add, move and remove an Entry written once, so that a fix applies to every Section.
7. As a maintainer, I want the repeated Entry controls to be one component, so that they look and behave the same everywhere.
8. As a maintainer, I want each Section to own its display, so that I can change one Section without affecting the others.
9. As a maintainer, I want no code that only tests call, so that everything I read matters.
10. As a reader, I want the main component first in a file and its children below, so that I read in a logical order.
11. As a reader, I want names that say what the code does or name a domain concept, so that I understand a file before opening it.
12. As a reader, I want a page to show what it contains, so that I get the overview from its JSX.
13. As a reader, I want files of a reasonable size with one responsibility, so that I can keep them in mind.
14. As a reviewer, I want one PR per ticket, so that each review stays short.
15. As a reviewer, I want pure moves in their own commit, so that I can tell them from real changes.
16. As a reviewer, I want to approve the pattern on one Section first, so that a wrong choice is cheap to correct.
17. As a reviewer, I want existing assertions left alone, so that passing tests prove the app still works.
18. As a coding agent, I want one clear example of a Section, so that I follow the right pattern.
19. As a coding agent, I want related code close together, so that I read fewer files for a change.
20. As a CV editor user, I want to edit, reorder, collapse and delete Entries as today, so that my habits do not change.
21. As a CV editor user, I want autosave, validation and error messages to behave as today, so that I do not lose work.
22. As a CV editor user, I want the CV preview and the downloaded PDF to stay the same, so that my CV looks as I left it.
23. As a CV editor user, I want Go to to reach the same Sections and Entries, so that navigation keeps working.
24. As a Library user, I want my stored CVs to open as before, so that the change is invisible to me.
25. As a Library user, I want files I exported earlier to import as before, so that my backups stay useful.
26. As a Library user, I want to select, create, duplicate, import, export and delete CVs as today, so that the Library stays familiar.

## Implementation Decisions

- **Scope:** the whole app. Parts that already read well are not restructured.
- **Architecture:** Feature-Sliced Design stays. The editor keeps its two segments. Each Section gets one concern folder with the same name in both. Code used by several Sections stays in its own concern folder. The architecture lint checks do not change.
- **Section contents:** each Section owns its editor, its part of the CV preview, its Go to targets, and how its data is read and created. The preview document, the Go to list and the editor page only assemble Sections.
- **Fields:** field types are inferred from the CV content schema in the CV entity. Reading stays tolerant, because older stored CVs can lack fields. Stored content keeps its loose type, since it is not validated on read.
- **Shared Entry logic:** one hook, `useSectionEntries`, gives a Section its Entries and the add, move and remove actions. It works on the existing single TanStack Form, as ADR 0005 requires, with no second draft store. The array field stays mounted, because the autosave listener fires only for a mounted field.
- **Shared Entry controls:** one component, `EntryActions`, holds delete with its confirmation, position and drag. The Section gives it the labels.
- **No configuration engine:** Sections are written in plain JSX. Generating the form, the Go to targets and the preview from a description was rejected, because it is harder to read and debug.
- **Names:** they follow the meaningful-names rule. `ExperiencesEditor` edits Experiences, `ExperiencesPreview` shows them in the CV preview, `CvSummary` shows one CV in the Library, `LibraryActions` holds the Library buttons. Only code a ticket already touches is renamed.
- **File order and size:** they follow the top-down-file-order rule.
- **Data:** the stored and exported CV shapes do not change. The app is in production.
- **Delivery:** one branch and one PR per ticket. The user reviews each PR before it is merged, and the next ticket starts after that. A bug found on the way gets its own ticket.

## Testing Decisions

- A good test checks what the user or a caller observes, not how the code is arranged. That is what makes this refactor safe.
- No new seam. The existing ones protect the work: the mounted editor with a mocked save, the mounted Library page, the rendered CV preview document, and the CV entity public API for storage, import and export.
- What tests assert does not change. Only imports, renamed identifiers and file locations may.
- One exception, for dead code. If the app still has the behavior a test covers, keep the scenario and the expected result, and run them through the code the app uses. If the app has no such behavior, show the user the list and remove the test only after they agree.
- Prior art: the editor integration tests, the Section form tests, the Library page tests, the preview document tests and the CV repository tests.

## Out of Scope

- New features, new Sections, and visual changes.
- Changes to storage, to the import and export formats, or to autosave timing.
- Restructuring the Library modals, the shadcn wrappers, the translations and the app shell, apart from reading order.
- A lint rule for file size, reading order or names: these are checked in review.

## Further Notes

Measured at commit `97b75ee`, tests excluded:

- 15 exported Section helpers have no caller in the app.
- An Experiences field is described 4 times (schema, type, empty value, reader), and adding one touches 6 files. The work succeeds if that number goes down.
- The editor page has 405 lines and 7 components. The Library page has 402 lines.
