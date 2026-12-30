---
description: Keep agent context small with targeted search, scoped diffs and quiet check output. Correctness comes first.
alwaysApply: true
---

# Lean context

- Search first with `rg -n`, then read only the relevant line range. Read a whole file only when it is short or you really need all of it.
- Do not `cat` or `sed` several full files in one command.
- Do not re-read a file already in context unless it changed.
- Start with `git diff --stat`, then diff only the paths that matter. Exception: a code review must read the complete diff, path by path if large.
- For tests, lint and typecheck: run every required check, but show only failures and the final summary. Never hide the exit code (a bare pipe to `tail` or `grep` masks it). Never skip a check to save tokens.
- Correctness wins: if an excerpt is not enough to be sure, read more.
