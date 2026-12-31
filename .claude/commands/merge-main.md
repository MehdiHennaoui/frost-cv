---
description: Squash the current feature branch into one commit on main, push main, then delete the branch locally and on origin
allowed-tools: Bash(git:*), Bash(gh:*)
---

Squash the current feature branch into one commit on `main`, push `main`, then delete that feature branch locally and on `origin`.

## Before you start

1. Run `git branch --show-current`. If it is `main` or `master`, stop and say so.
2. Note the feature branch name. You will delete exactly that branch after the merge.
3. Commit leftover work first. If `git status` shows changes that belong on this branch:
   - Stage the relevant files and commit on the feature branch with a Conventional Commits message. Run hooks, never `--no-verify`.
   - Push the branch (`git push -u origin HEAD` if needed) so the remote matches before the merge.
   - Ask the user only if something looks unsafe to commit (secrets, unrelated junk, an ambiguous mix).
4. Do not stash by default.

Never force-push. Never delete `main` or `master`. Use `git branch -D` only after the check in "Delete the feature branch".

## Squash and merge

The whole branch lands on `main` as **one commit**.

1. Bring the branch up to date: `git fetch origin`. If `git log HEAD..origin/main --oneline` lists commits, run `git merge origin/main`. On conflicts, stop and ask the user.
2. Push the branch (`git push -u origin HEAD`), so the remote matches what you squash.
3. Read `git log origin/main..HEAD` and write one message for the whole branch: a Conventional Commits subject that describes the result, then a short body with the main changes. Do not paste the list of commits. Keep the `Co-Authored-By` lines, without duplicates.

If the branch has an open PR (`gh pr view --json number,state,mergeable,url`):

1. If it is not mergeable, stop and say why.
2. Run `gh pr merge --squash --subject "<subject> (#<number>)" --body "<body>"`. Check that the PR state is `MERGED`.
3. Run `git checkout main`, then `git pull --ff-only`.

If there is no PR:

1. Run `git checkout main`, then `git pull --ff-only`.
2. Run `git merge --squash <feature-branch>`, then `git commit` with the message. Run hooks, never `--no-verify`.
3. Run `git push origin main`.

## Delete the feature branch

After `main` has the squashed commit and is pushed:

1. Run `git diff --stat main <feature-branch>`. It must be empty: this proves that `main` has all the work. If it is not, stop, delete nothing and show the difference.
2. Run `git branch -D <feature-branch>`. `-d` can refuse here, because a squash does not keep the branch commits.
3. `git push origin --delete <feature-branch>` if the remote branch still exists
4. `git fetch --prune`
5. Stay on `main`, then show `git status -sb` and a one-line summary of what was merged and deleted.

## Do not

- Merge or delete when the user only asked about the flow.
- Leave the feature branch checked out after a successful merge.
- Skip the remote delete when the remote branch still exists.
