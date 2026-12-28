---
description: Merge the current feature branch into main, push main, then delete the branch locally and on origin
allowed-tools: Bash(git:*), Bash(gh:*)
---

Merge the current feature branch into `main`, push `main`, then delete that feature branch locally and on `origin`.

## Before you start

1. Run `git branch --show-current`. If it is `main` or `master`, stop and say so.
2. Note the feature branch name. You will delete exactly that branch after the merge.
3. Commit leftover work first. If `git status` shows changes that belong on this branch:
   - Stage the relevant files and commit on the feature branch with a Conventional Commits message. Run hooks, never `--no-verify`.
   - Push the branch (`git push -u origin HEAD` if needed) so the remote matches before the merge.
   - Ask the user only if something looks unsafe to commit (secrets, unrelated junk, an ambiguous mix).
4. Do not stash by default.

Never force-push. Never delete `main` or `master`. Use `git branch -D` only if `-d` fails and you have verified the branch is fully merged.

## Merge

Prefer an open PR when one exists:

1. Run `gh pr view --json number,state,mergeable,url` for the current branch.
2. If the PR is open and mergeable, run `gh pr merge --merge` (use `--squash` only if the user asked). Wait for it to complete.
3. Run `git fetch origin`, `git checkout main`, `git pull`.

If there is no PR:

1. `git fetch origin`
2. `git checkout main` then `git pull`
3. `git merge <feature-branch>`
4. `git push origin main`

## Delete the feature branch

After `main` has the merge and is pushed:

1. `git branch -d <feature-branch>`
2. `git push origin --delete <feature-branch>` if the remote branch still exists
3. `git fetch --prune`
4. Stay on `main`, then show `git status -sb` and a one-line summary of what was merged and deleted.

## Do not

- Merge or delete when the user only asked about the flow.
- Leave the feature branch checked out after a successful merge.
- Skip the remote delete when the remote branch still exists.
