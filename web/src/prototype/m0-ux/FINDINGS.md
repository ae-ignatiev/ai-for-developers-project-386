# M0 UX prototype findings

Status: **Variant B confirmed by the reviewer on 2026-12-18.** The complete
A/B/C prototype viewer, screenshots, and run instructions are intentionally
preserved on this branch as primary-source assets. This is the UX direction for
implementation, not production code to merge directly.

## Review assets

- [Variant A — Owner Dashboard](assets/variant-a-dashboard.png)
- [Variant B — Wisher wizard](assets/variant-b-wizard.png)
- [Variant C — Owner Dashboard](assets/variant-c-dashboard.png)
- [Variant C — 390px Wisher flow](assets/variant-c-mobile.png)

Run `npm run prototype` and open
<http://127.0.0.1:5174/prototype/m0-ux>. Every screen and injected state is
reachable from the dark prototype bar and survives a reload through query
parameters.

## Variant trade-offs

### A — Sections and progressive disclosure

The classic Owner navigation is immediately legible. Wisher stays in one
document while duration, day, time, and details appear in order. This most
closely follows the README sequence and needs the least navigation state. Its
main cost is a long desktop page after all sections are open.

### B — Agenda, sidebar, and wizard

The Owner sidebar and Invitation master/detail workspace provide the densest
overview. The one-question-per-step Wisher wizard keeps the booking summary
visible and gives each decision clear Back/Continue actions. It has the most
explicit navigation and the highest implementation complexity of the three.

### C — Linear mobile-first flow

Owner accordions and the date ribbon compress well. Completed Wisher steps
remain visible and editable above the current step, while the sticky action
keeps the next action reachable on a small screen. The accordion and sticky
action need careful vertical-space management on short devices.

## State and navigation decisions demonstrated by all variants

- Owner has only Dashboard, Calendar, and Invitations navigation. Selecting a
  mini-Calendar day opens the full Calendar with that day selected.
- Active and revoked Invitations share one list. Revoke uses an explicit inline
  confirmation, is irreversible, and preserves read-only Meeting history.
  Copy uses the current origin plus `publicPath`.
- Invitation create/edit uses a full form with at least one unique fixed
  duration and one format. Conditional offline/online fields disappear when
  their format is disabled. Existing Meeting snapshots are not edited.
- Wisher chooses duration → day → time → details. Changing an upstream choice
  clears downstream choices. The calendar exposes only the inclusive 14-date
  booking window; unavailable days are disabled.
- An active day without starts shows an empty state, not an Invitation error.
  Availability never reveals busy intervals or other Wishers' Meetings.
- The Meeting form requires exactly one format. Offline keeps an editable
  default location. Online shows the Owner phone and states prominently that
  Wisher calls Owner; Wisher phone is only a backup contact.
- Field validation appears next to the relevant control. A slot conflict keeps
  all entered data, clears only the start, and requests a new availability
  choice. A server error keeps the start and all fields for a manual retry;
  there is no automatic mutation retry. A stale Invitation restarts parameter
  selection. A revoked public Invitation exposes no parameters or phone.
- Successful booking shows the complete offline/online confirmation once and
  warns Wisher to save it because M0 has no permanent Meeting URL.
- Desktop grids collapse to one column on small screens. Calendar controls and
  primary actions remain usable at 390px without horizontal page overflow.

## Validation performed

Headless Chrome checks exercised deep-linked conflict/server/validation states,
revoked secrecy, empty Meetings, keyboard variant switching, no-slot handling,
Invitation validation/create/edit/revoke/copy, successful online and offline
booking, and 390px layout width. TypeScript, frontend lint, and production
frontend build also pass. The repository-wide `mise run check` result is
recorded in the issue handoff.

## Confirmed decision

The reviewer selected **B: agenda/sidebar for Owner and one-question-per-step
wizard with a persistent summary for Wisher**. No additional hybrid with A or C
is assumed. A and C remain available in the viewer for context, while B is the
only confirmed direction. The shared state/navigation behaviors above remain
part of the decision. No production implementation should be copied directly
from this throwaway code.
