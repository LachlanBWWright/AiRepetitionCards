# Recall compared with Anki

See [implemented improvements and remaining gaps](anki-improvements.md) for the
follow-up work. This document preserves the original comparison findings.

## Assessment

Recall already has much of an advanced spaced-repetition application's feature
set. Its largest competitive problem is turning those capabilities into a fast,
predictable daily tool. Prioritize review and authoring workflows, native quality,
and demonstrated data durability before adding more learning modes.

This review compares current source, project documentation, and existing
Storybook captures with Anki's official documentation. It is not a timed
head-to-head benchmark, an installed-Anki test, or physical-device verification.
Implemented behavior, usability findings, intentional differences, and unproven
release properties are distinguished below.

## What already exists

Do not create a roadmap that incorrectly lists these as missing:

- FSRS reviews, retention settings, learning/relearning steps, presets, parent
  budgets, automatic sibling burying, leech handling, review undo and due previews.
- Basic, reversed and cloze notes, shared fields/templates, type conversion,
  typed answers, image occlusion, equations, images, audio and presentation settings.
- Structured/Boolean search, saved searches, Cards/Notes browsing, tags,
  configurable columns, bulk editing and saved filtered study collections.
- Statistics, forecasts, a workload simulator and experimental local fitting.
- Local desktop/mobile storage, optional sync, automatic recovery points,
  version history, media maintenance and private media backups.
- APKG/COLPKG import, APKG export, stable-identity reimports and explicit
  conversion warnings. COLPKG import is bounded content import, not full Anki
  collection/preferences replacement.

Evidence: [study customization](study-customization.md),
[shared notes](note-authoring.md), [Anki interchange](anki-interchange.md),
[collection browser](collection-browser.md), [recovery](collection-recovery.md).

## Highest-priority improvements

### 1. Make repeated reviewing the simplest workflow

Anki presents a deck list, a study entry and a focused question/reveal/rating loop.
Its reviewer also gives direct access to editing and card operations.
See [Studying](https://docs.ankiweb.net/manual/studying).

Recall's review mechanics exist, but the current Home and subject views expose
repeated Review/Tutor/Improve actions, nested navigation, and management controls
before learning content. The phone subject screenshot puts its first question
approximately 690px down the page. Native authoring renders workspace management,
the editor and the library in one long column.

Required change: focused Review, Add/Edit and Browse destinations, with Tutor and
activities available in context. Editing during review should preserve the card
and return to that session. Keep repeated status and advanced settings outside
the study reading region. The [second visual review](frontend-design-review-round-2.md)
contains component references and screenshot evidence.

Acceptance: test a realistic 100-review session and an interrupted edit/resume
journey on all clients. Record navigation, mistakes, latency and recovery;
compare the same tasks in Anki before claiming better throughput.

### 2. Close concrete reviewer-control gaps

Anki supports Space/Enter for Good after revealing an answer and manual burying
of a card or note until the next day, separately from suspension.
See [Questions, answer buttons and card operations](https://docs.ankiweb.net/manual/studying).

Recall's `reviewerKeyAction` only treats Space/Enter as reveal inputs before
reveal; default Good is `3`. Its queue automatically buries siblings, but this
review found no manual Bury card/note command or Unbury flow. Native external
keyboard support is explicitly a remaining limitation.

Required change: offer an Anki-familiar keyboard profile, manual card/note burial
with study-day expiry and undo, and native hardware-keyboard support. Preserve
input/dialog guards and never rate a hidden answer. Keep burial, suspension,
deletion and Improve later distinct in both UI and domain state.

Evidence: `packages/application/src/review/presentation/reviewer-controls.ts`,
`packages/domain/src/reviewer-settings.ts`, `ReviewCardActions.tsx`,
[reviewer controls](reviewer-controls.md). Automatic sibling burial is already
implemented; it is not the missing feature.

### 3. Prove data trust on signed devices

Anki documents automatic recovery and independent media-inclusive backups.
Its ordinary automatic backups exclude media; Recall should not copy that
limitation into its full backup flow.
See [Backups](https://docs.ankiweb.net/manual/backups).

Recall already has substantial transaction, retry, recovery and append-only
history protections. However, the project's own release documentation leaves
signed-device upgrades, real OAuth/sync delivery and physical-device interruption
testing as release gates. That is an evidence gap, not proof of data loss.

Required change: execute and retain the existing desktop-to-offline-phone-to-sync
journey, auth expiry, conflict resolution, interrupted media transfer, force-stop,
upgrade and independent backup restore on released artifacts. Show local save,
pending upload and account confirmation clearly. Do not equate sync with backup.

Evidence: [daily-use acceptance](daily-use-acceptance.md),
[mobile release](mobile-release.md), [desktop release](desktop-release.md).

## Next improvements

### Author notes rapidly, with a consistent note/card model

Anki's editor makes note type, destination deck, fields and tags part of one
repeatable workflow. Recall supports comparable source-note relationships but
splits independent cards and shared notes into different entry paths and uses
subject/deck/area terminology inconsistently in user-facing tools.

Unify the authoring entry, make generated siblings clear, remember the chosen
type/destination, and keep Save and add another, sticky fields and duplicate
handling fast. Support direct attachment and preview during basic-card creation:
the documented save-and-reopen requirement for inserting a newly attached image
adds avoidable work. Keep advanced template controls secondary.

Sources: [Anki adding/editing](https://docs.ankiweb.net/manual/editing),
[Recall authoring](note-authoring.md).

### Give the collection browser a first-class destination

Recall's search and bulk capabilities are much stronger than its simple card list
suggests. They are documented under Study tools → Manage scheduling → Browse
cards, which makes ordinary collection management sound like schedule surgery.

Expose Browse directly. Preserve query, selection and scroll while editing;
combine a desktop result list with an editing/preview pane; use focused native
detail screens. Provide discoverable saved searches and practical shortcuts such
as failed today, suspended, and missing media. Keep preview and rescheduling modes
explicit when launching filtered study.

Sources: [Anki browser](https://docs.ankiweb.net/manual/browsing),
[Anki filtered decks](https://docs.ankiweb.net/manual/filtered-decks),
[Recall browser](collection-browser.md), [study tools](study-customization.md).

### Make migration limits predictable

Recall already previews sanitization and preserves supported scheduling; adding
another generic warning is insufficient. Anki's HTML/CSS templates can express
layouts that Recall's safe text templates cannot. Recall also documents APKG
export losses for rich formatting, masks, typed-answer normalization and speech.

Broaden representative round-trip fixtures and visual comparisons, document
exact per-feature losses, and make the appropriate export choice obvious:
Anki transfer versus full-fidelity Recall transfer versus private recovery backup.
Cover mobile share/import and interrupted imports on actual devices. Preserve
explicit refusals for unsupported content; do not silently flatten it or enable
arbitrary imported JavaScript for compatibility.

Sources: [Anki templates](https://docs.ankiweb.net/manual/templates/intro),
[Recall interchange limits and existing fixture coverage](anki-interchange.md).

### Validate large-collection responsiveness before raising limits

Recall supports 50,000 cards per subject, but capacity is also bounded by 50 MB
workspace content, 100 MB local snapshots and import/media budgets. Browser pages
contain 50 rows; some bulk/filtered operations are limited to 500 cards. The local
workspace remains a complete serialized document, with memory proportional to
its content even though SQLite writes and search indexing are improved.

Measure real-device cold start, review-save latency, edit latency, memory and
sync on representative media-heavy collections. Move toward entity-level storage
and incremental updates where measurements justify it. For large bulk jobs, use
previewed resumable batches with clear atomicity instead of merely increasing
schema limits. No evidence here establishes that Anki is a particular multiple
faster; measure both with the same corpus.

Sources: [collection storage/benchmark](collection-browser.md),
`packages/domain/src/collection-capacity.ts`.

### Validate optimization, and make statistics useful for decisions

FSRS support is not missing. Recall's local fitter is explicitly experimental,
with synthetic independent-reference checks but no demonstrated representative
user-corpus parity with Anki's optimizer. Keep that distinction visible. Compare
holdout calibration, runtime and workload on the same real histories before
making parity claims; do not change live schedules merely to produce a result.

Statistics and simulation already exist. Improve their entry points and connect
them to decisions: what is due, why cards are excluded, what keeps failing, and
what a retention change implies. Explain measured retention versus predicted
recall. Reconcile stale simulator documentation: `study-customization.md` still
describes 24-hour days without sibling rules, while the current implementation
and `scheduler-optimization.md` include local study-day boundaries and burying.

Sources: [Anki deck options](https://docs.ankiweb.net/manual/deck-options),
[Anki statistics](https://docs.ankiweb.net/manual/stats),
[Recall fitting evidence](scheduler-optimization.md),
`packages/application/src/review/statistics/workload-simulation.ts`.

## Differentiation and deliberate differences

Recall's promising distinction is explaining and repairing difficult cards,
proposing prerequisites, and moving from a conversation into approved material.
Prioritize one coherent repair flow over adding more activity selectors. Keep
ordinary reviewing independent of AI availability, and make unsaved proposals and
conversation-retention boundaries visible. External JSON handovers are useful,
but currently only support basic-card CRUD, not complex note/cloze/mask editing.

Anki has an extensible add-on ecosystem; Recall's handover workflow is not an
equivalent plugin platform. A documented, scoped integration API may eventually
serve advanced users, but building a plugin marketplace is lower priority than
the daily workflow and reliability work.
See [Anki add-ons](https://docs.ankiweb.net/manual/addons) and
[Recall handovers](external-agent-handover.md).

Do not treat browser offline storage as a straightforward Anki parity omission:
AnkiWeb is an online study/sync service too. Recall's desktop/mobile local-first
clients are the relevant offline comparison. Durable browser storage would be a
separate privacy/product decision.
See [AnkiWeb sync](https://docs.ankiweb.net/manual/syncing).

## Recommended delivery order

1. Focused daily review and native editing/proposal flows; familiar reviewer
   controls and manual burial; verify session-preserving edits.
2. Signed-device offline/sync/upgrade/restore acceptance and visible recovery.
3. Fast unified authoring and a discoverable collection browser.
4. Real collection performance, broader migration acceptance and optimizer
   evaluation; improve actionable statistics alongside these measurements.
5. Deepen the card-repair/tutoring advantage; expand integrations after the core
   workflow is dependable.

No application behavior was changed and no runtime checks were rerun for this
assessment. Existing tests and documentation were inspected as evidence, not
represented as newly executed verification.
