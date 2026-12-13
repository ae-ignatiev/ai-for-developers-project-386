# Quality gates

Install [mise](https://mise.jdx.dev/getting-started.html) version 2026.12.7
or newer, then run:

```sh
mise trust
mise install
mise run setup
mise run check
```

`mise.toml` pins the checker versions for developers and CI. `hk.pkl` defines
the checks once: staged-file checks before commit, `mise run check` before
push, and the same full command in `.github/workflows/quality.yml`.
Hooks are repository-local and run through mise. They check without fixing
or staging changes. CI also runs weekly and on manual dispatch.
Keep mise on your shell's `PATH` when using these commands.

## Scope

- **rumdl:** tracked Markdown, including this project's Russian specification.
- **jactionlint:** tracked GitHub Actions workflows; warnings fail the check.
  ShellCheck checks their embedded shell scripts through jactionlint.
  Its built-in generated-file handling skips policy rules for the Hexlet-owned
  workflow, but still checks correctness and security. No custom suppression
  or baseline is applied. Project-owned workflows must use full-SHA action pins.
- **Betterleaks:** tracked working-tree files plus all local Git refs in the
  full check; staged additions before commit. Output redacts detected secrets,
  inline allow comments are ignored, and live credential validation is off.
  CI fetches complete history.
- **agnix:** tracked agent instruction files, with warnings treated as errors
  and inline suppressions ignored.

Only tracked files are selected. Add new files to Git before running the full
check. Untracked local experiments and dependencies are not adopted or scanned.
Deleting a file does not remove its secrets from Git history.

## Deferred checks

The README requires Go, Docker, TypeSpec and OpenAPI, but none has a tracked
implementation yet. Add their applicable gates alongside those implementations,
including race-enabled booking tests and Docker build/run checks.
Frontend tooling, architecture checks, coverage, dependency vulnerability
scanning and dependency updates await tracked source, manifests or contracts.
No independent config-schema checker is needed for workflows already checked
by jactionlint; mise and hk validate their own configuration when run.

The upstream catalog has no verified recommendation for container-image
scanning or image-layer efficiency. No tool from its **Under review** list
has been installed. No commit-message convention is imposed.

## Exceptions and CI enforcement

Keep exceptions narrow: a specific path and rule, a reason and human approval.
Security exceptions must expire automatically and be checked on the schedule.
Do not lower check severity or discard findings to make a change pass.

The Hexlet workflow remains unchanged. Its mutable action references are an
upstream-owned limitation, not an endorsement for new workflows.

After pushing, verify the **Quality gates** job runs on the pull request.
Configure it as a required status check in GitHub branch protection if merges
must be blocked; a workflow alone cannot prevent an administrator merging.

## Adoption verification

Verified locally on 2026-12-13. The original two Markdown files had 66 findings:
MD013: 26, MD069: 19, MD025: 9, MD012: 4, MD032: 4, and one each of MD009,
MD026, MD041 and MD064. Formatting, heading hierarchy and nested lists were
corrected without changing the product requirements. No baseline was needed.

The full proposed file set passes `mise run check`. On an isolated scratch
branch, real violations made the aggregate command exit 1 for rumdl,
jactionlint, ShellCheck, agnix and Betterleaks. An actual commit was rejected
for a staged secret hidden by clean working-tree content. A secret added then
removed in scratch commits still failed the history scan and pre-push hook.
Synthetic credentials were never added to this repository.

GitHub CI and branch protection have not been verified remotely: this adoption
has not been committed, pushed or published as a pull request.
