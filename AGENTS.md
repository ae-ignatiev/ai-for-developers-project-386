# Repository checks

## Project overview

Регистратура is a meeting-booking service; `README.md` is its specification.

## Required checks

- Run `mise run check` before completing a change; every check must pass.
- Generate `api/openapi.json` and `web/src/api.generated.ts` from
  `api/main.tsp` with `mise run generate`; never edit the outputs by hand.
  Add both outputs to Git so the generation-drift check can verify them.
- `.github/workflows/hexlet-check.yml` is generated and owned by Hexlet.
  Leave it unchanged; its upstream instructions forbid editing it.
- Keep lint rules enabled. Exceptions require a human decision, a specific
  path and rule, and a reason. Security exceptions also need an enforced
  expiry date.

## Agent skills

### Issue tracker

Track specs and tickets in `.scratch/`. For paths, numbering, and comments,
see [the issue tracker guide](docs/agents/issue-tracker.md).

### Triage labels

Use the five default labels on local tickets. For their meanings, see
[triage labels](docs/agents/triage-labels.md).

### Domain docs

Регистратура has one booking domain. Before exploring it, follow
[the domain guide](docs/agents/domain.md).
