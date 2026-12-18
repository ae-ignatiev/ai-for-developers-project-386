# THROWAWAY: M0 Owner/Wisher UX prototype

Decision: **Variant B was confirmed by the reviewer on 2026-12-18.** The full
A/B/C viewer and the run instructions below are preserved for later review.

Original question: which navigation, information hierarchy, responsive behavior,
and state transitions make the agreed M0 flows understandable without turning
this planning task into a production implementation?

Run from the repository root:

```sh
npm run prototype
```

Open <http://127.0.0.1:5174/prototype/m0-ux>. The floating bottom switcher and
the `?variant=A|B|C` query parameter select the variant. Left/right arrow keys
also switch variants unless a form control has focus. The dark prototype bar
can jump directly to any screen and inject empty, validation, conflict, server,
or stale states. Its expandable state panel exposes the full relevant state.

## Variants

- **A — Sections and progressive disclosure:** classic Owner top navigation;
  the Wisher page reveals duration → day → time → details in one document.
- **B — Agenda, sidebar, and wizard:** Owner sidebar and Invitation
  master/detail workspace; Wisher completes one question per step with a
  persistent summary rail.
- **C — Linear mobile-first flow:** compact accordions and a date ribbon for
  Owner; completed Wisher steps remain editable above the current step, with a
  sticky continuation action.

All variants use the same in-memory fixtures and mutations. No API calls,
browser persistence, new product assumptions, or production routes are added.
This branch is an asset for issue #4, not an implementation to merge into main.
See [findings and review assets](FINDINGS.md) for the trade-offs and the human
variant-selection question.
