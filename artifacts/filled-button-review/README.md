# Filled secondary buttons

Outlined buttons are replaced with muted filled secondary buttons across shared web/Electron and native controls. The supported button variants are `default`, `secondary`, and `destructive`. Ghost and outline variants remain unavailable. Shared dialog close/cancel actions use the same secondary style. Focus indicators, disabled states, sizing, and spacing remain intact.

The UI control policy rejects the removed outline variant. Badges keep their separate styling API.

Validation: six control-policy tests, control audit, source limits, workspace typechecks, lint, and Storybook build. Targeted captures cover the button catalog, backup, account settings, and subject home at 390px and 1440px. Native changes were typechecked; device visuals were not verified.
