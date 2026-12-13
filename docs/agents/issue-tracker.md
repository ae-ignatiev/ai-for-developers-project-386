# Issue tracker: local Markdown

Keep each feature in `.scratch/<feature-slug>/`.

- Publish the feature spec as `spec.md`.
- Publish each implementation ticket as `issues/NN-<slug>.md`, numbered from
  `01` within the feature. Use one file per ticket.
- Record triage state near the top, for example `Status: needs-triage`.
  See [triage labels](triage-labels.md) for the accepted values.
- Append discussion under `## Comments` to preserve the ticket's history.
- Fetch a ticket by path, or by feature and number. If a number matches
  multiple features, ask which feature the user means.

## Wayfinding

For a wayfinding effort, keep `map.md` in the effort directory with sections
for Notes, Decisions so far, and Fog. Give each question its own numbered
ticket under `issues/`.

Record its `Type:` as `research`, `prototype`, `grilling`, or `task`.
List dependencies near the top, for example `Blocked by: 01, 03`.

Take the lowest-numbered open, unclaimed ticket whose blockers are all
resolved. Set `Status: claimed` before starting. On completion, append
`## Answer`, set `Status: resolved`, and add a one-line finding and ticket
link to the map's Decisions so far section. These are wayfinding states;
implementation tickets use the triage labels.
