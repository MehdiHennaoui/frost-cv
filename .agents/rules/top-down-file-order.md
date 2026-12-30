---
description: Order each file top-down, exported parent first, then children in reading order.
alwaysApply: true
---

# Top-down file order

A file reads from the general to the detail. The reader meets the exported component or function first, then what it uses.

## Order

1. Imports
2. Types and constants
3. The main exported component or function
4. Child components, in the order a reader meets them: a child comes after its parent, siblings follow their order in the JSX
5. Small helper functions

```tsx
const MAX_ITEMS = 5;

export function CvPage() {
	return <CvSidebar />;
}

function CvSidebar() {
	return <CvSidebarItem label={itemLabel(MAX_ITEMS)} />;
}

function CvSidebarItem({ label }: { label: string }) {
	return <p>{label}</p>;
}

function itemLabel(count: number) {
	return `${count} items`;
}
```

## File size

- Keep a small child in its parent's file while only that parent uses it. One file per component scatters the code.
- From about 300 lines, ask whether the file has more than one responsibility. Around 400 lines, split it.
- A file under 400 lines that reads well can stay whole. Tests, translations, generated files and `src/shared/ui/` are exempt.

## Do

- Declare components and module-level functions with `function`: hoisting lets a parent use a child declared below it.
- Apply the same order outside React: exported function first, its private functions below.
- Move a child to its own file when it grows large or a second file needs it.
- When a file has several exports of equal weight, keep each one next to its own private helpers.

## Do not

- Declare a component as `const X = () => …`.
- Move a `const` below code that reads it while the module loads (for example a schema built from another schema).
- Mix a reorder with a behavior change in the same commit: a pure move is easy to review.
- Reorder generated files or the shadcn wrappers in `src/shared/ui/`.
