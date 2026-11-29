# Primary and destructive buttons only

The shared web/Electron and native button APIs expose only `default` (primary) and `destructive`. All former secondary action usages now use primary styling, including dialog cancel/close controls. Secondary, outline, ghost, and link button variants are rejected by the control audit. Badges retain their independent API; actual navigation anchors retain link semantics.

Sizes, spacing, keyboard focus, disabled states, and native touch targets are preserved. Storybook catalogs show only the supported button purposes.

Validation covers six control-policy tests, the source control audit, source limits, workspace typechecks, lint, and Storybook build. Eight targeted Storybook captures cover the catalog, backup, account settings, and subject home at 390px and 1440px. Native was typechecked; device visuals were not verified.
