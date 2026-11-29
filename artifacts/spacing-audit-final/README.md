# Spacing audit and fixes

Five Luna agents searched separate areas while the root agent integrated dashboard and dialog spacing. Fixed stacked parent gaps and child margins/padding, mismatched label/control separation, narrow mobile filters, ragged action rows, missing native field/touch-target heights, and non-wrapping editor actions. The three approved button variants remain unchanged.

The rhythm is 8px labels/fields, 16px related groups, and 24px sections. Semantic groups, scrolling containers and real multi-column layouts remain; redundant wrappers and decorative padding layers were removed.

`review.html` compares earlier captures with the latest implementation. `manifest.json` records 44 targeted captures: 20 flows at 390px/1440px plus four 320px checks. All have zero horizontal overflow and no browser exceptions. The contact sheets cover this targeted set, not every application state.

New fixtures cover portable deck transfer (ready and real validated ZIP preview) and expanded appearance/speech settings. Source-owned regression tests live in apps/web/tests/e2e/spacing.test.mjs; six browser cases verify actual section gaps, equal widths/heights, label gaps and mobile action alignment.

Validation passes: root typecheck (20 packages), lint (five tasks), Storybook build, source limits, shared control policy, focused formatting, and all six geometry regressions. Web and Electron share these layout changes. Native fields and spacing were updated and typechecked; native device rendering remains unverified.
