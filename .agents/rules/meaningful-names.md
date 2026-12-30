---
description: Name components, hooks and files after what they do or the domain concept they represent.
alwaysApply: true
---

# Meaningful names

A name says what the code does or which domain concept it represents. Take domain words from [GLOSSARY.md](../../GLOSSARY.md).

## Do

- Name by role: `LibraryActions`, `ExperiencesEditor`, `useSectionEntries`.
- Name the file after its main export: `library-actions.tsx` for `LibraryActions`.
- Let a page assemble named parts, so reading its JSX tells what the page contains.

## Do not

- Name product code after its look or its widget: `CvCard`, `TopBar`, `LeftPanel`. Widget names belong to `src/shared/ui/`.
- Use vague names: `Wrapper`, `Container`, `Item`, `helpers`, `utils`.
- Rename code a task does not otherwise touch: it makes the review longer.
