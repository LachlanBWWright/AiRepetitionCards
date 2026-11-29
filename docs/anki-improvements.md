# Anki comparison: implemented improvements

This records the implementation following the [product review](anki-product-review.md).
It distinguishes completed code changes from release/device work that remains.

## Daily review

- Default web/Electron Space and Enter reveal the question first, then select
  Good after reveal. Explicit ratings remain 1–4. Modified/repeated keys, typing,
  dialogs, menus, background windows and save barriers retain their guards.
- Manual card or shared-note burial defers cards until the next configured local
  study-day boundary. Routed note siblings are included. It does not change a
  schedule, append an answer, or suspend a card. Unbury restores manually buried
  cards early. Queue admission and direct review recording both enforce burial.
- Burial is private validated study state, preserved by sync/backup and identity
  normalization, and excluded from reusable scheduling presets. Backend validation
  accepts integer millisecond timestamps and rejects malformed values. Update all
  clients and the backend together before using the field across devices.
- Native review now groups management, suspension and extra practice behind
  Study tools, leaving Undo and the study material visible. Opening these tools
  pauses review automation. Revealed answers retain question context on all clients.

## Authoring and collection management

- Native card editing hides workspace creation, history, deck management and the
  card list. Existing pending-save, cancellation, retained-draft and duplicate
  safeguards remain. Stored drafts are not discarded by hiding surrounding views.
- Browse cards is directly available from subject pages, without entering schedule
  management. Web/Electron also offer B for Browse and A for Add while not typing
  or using an overlay.
- Selecting a browser result exposes question/answer content. Desktop has a
  preview beside the results; native has focused details and a return action.
  Edit selected card opens the existing editor, including cards from another
  subject. Browser query state survives this edit/return journey. Existing linked
  source-note handling and revision checks remain in use.
- Native browser view options and find/replace are collapsed until requested;
  status text is readable and navigation/tools use secondary styling. It is not
  mounted on the ordinary authoring path until the user opens Browse.
- Home no longer repeats Tutor/Improve commands or unavailable Review buttons in
  every subject row. Subjects still expose those activities through their normal
  activity selector. The daily-review entry is compact, with less repeated status.
  Phone subject headers avoid the separate full-width activity-selector row and
  repeated Card library heading.

## Tutor proposals

Native proposal editing is outside the conversation disclosure, so a pending card
is visible without expanding the conversation. It has explicit Question/Answer
labels, readable multiline fields, focus feedback and an unsaved notice.
Practice/material creation is a separate disclosure. Conversation offers one
selected composer task instead of simultaneously showing Ask and Check inputs.
Validation, duplicate acknowledgement and explicit approval are unchanged.

Native Storybook uses actual application components through React Native Web.
OS pickers use a marked browser-only mock because Expo UI's native picker does
not render in that environment. Its label/field styling now represents the
application palette; it is not evidence of native picker behavior on a device.

## Performance evidence

`pnpm benchmark:collection` now uses the root tooling slot and records an actual
answer through `recordReview`, instead of manually incrementing a repetition
counter. The search-index refresh computes each current row's compound key once
and checks reusable postings during that pass instead of a second full traversal.

Two diagnostic runs on this checkout, Node 22.22.1, used the same synthetic
50,000-card collection (15,127,992 serialized bytes) and in-memory SQLite:

| Operation                    | Before key-reuse change | After change |
| ---------------------------- | ----------------------- | ------------ |
| Record a real answer         | 12.5 ms                 | 12.9 ms      |
| Refresh search index         | 155.9 ms                | 108.1 ms     |
| Serialize/write after review | 83.6 ms                 | 85.7 ms      |

Both reused review postings and updated one persisted chunk for a constant-length
localized edit. These are individual diagnostic samples under local load, not
statistically established speedups, device latency or Anki comparisons. Opening
and reconciling a workspace still requires memory/work proportional to its
contents. This is not an entity-level storage migration.

## Verification

- Focused domain regressions cover burial expiry, note siblings across subjects,
  invalid values, identity remapping, unchanged scheduling/history, filtered study,
  reviewer phases, search-index reuse and cross-subject editor construction.
- Existing recovery, crash/upgrade backup, media retry, real-world APKG import and
  independent optimizer-reference tests were rerun.
- The real local ASP.NET/Supabase verifier passed, including new burial settings
  round trips through independent clients and invalid timestamp rejection.
- The focused Storybook browser suite passed 51 checks, including burial/unbury
  without answers, keyboard guards, direct Browse, edit/return query retention,
  native draft confirmation, pending saves, duplicate approval and phone layouts.
- Captures in `artifacts/anki-improvements/after` cover actual web/native
  components at desktop and phone sizes. Interaction captures include selected
  browser cards and burial controls. Services are fixtures, not production.

## Remaining work and deliberate limits

- Native hardware-keyboard review controls are not implemented. They require a
  native key-event adapter; the current Expo UI surface does not expose the needed
  cross-platform global event API. Browser keyboard tests are not native coverage.
- Signed-device upgrade, force-stop/power-loss, OS keyboard/safe-area, native file
  sharing and production OAuth/sync acceptance still need the actual artifacts
  and target devices. Local API and SQLite regressions do not certify them.
- Large media-heavy user collections and representative real review histories
  are still needed for device benchmarks and optimizer-quality claims. The
  synthetic optimizer checks do not establish Anki parity.
- APKG's documented safe-template/conversion limits remain. Full-fidelity Recall
  ZIP transfer and independent private backups serve different purposes. No
  imported JavaScript was enabled and no unsupported content was silently kept.
- The basic-card-only external handover contract remains deliberately bounded;
  no plugin marketplace or general automation API was introduced.

These items remain explicit rather than being marked fixed by Storybook or test
counts. No signed build was published and no production configuration changed.

Final validation: production builds passed for Next.js web, Electron, and Expo mobile. Storybook captured 20 desktop/phone previews without horizontal overflow or browser errors. Native previews use React Native Web and a mocked OS picker; signed-device verification remains outstanding.
