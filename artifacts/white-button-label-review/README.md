# White button labels

Removed leftover muted, ink, foreground, and status-colour overrides from shared button callers and nested labels. Primary and destructive buttons have white labels. Native composite button text explicitly uses white. Account deletion uses the destructive variant instead of red text on a primary button.

The control audit now rejects local button text-colour overrides, including nested label overrides. A browser regression verifies the subject navigation button has a computed white label and a filled background.

Validation: six control-policy tests, seven browser regressions, control audit, source limits, workspace typechecks, lint, and Storybook build passed. Eight phone/desktop captures cover the button catalog, subject detail, backup, and subject home; no overflow or browser errors. Native was typechecked; device visuals were not verified.
