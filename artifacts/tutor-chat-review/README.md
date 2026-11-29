# Tutor conversation simplification

Removed conversation-retention controls and standalone research UI from the tutor. The research injection slots in tutor/materials views and their Storybook stories were removed. Tutor conversations and drafts now save automatically on this device, scoped to subject and account/provider, with no toggle. The empty composer hides the noninteractive server-model label and the context meter until measured usage exists.

The shared tutor hook handles web, Electron, and native persistence. A failed initial storage read prevents overwriting that record; late replies are scoped to the active store. Device-local conversations remain excluded from sync and workspace backups. Improve remains session-only; no save preference is exposed.

Validation: workspace typecheck, lint, Storybook build, source limits, and control audit passed. The final hook also passed focused typecheck/lint. Three storage regression tests pass. The browser regression verifies sending a message, automatic reply/draft persistence through reload, absence of save/research controls, and isolation after switching accounts. Desktop and phone captures have no overflow or browser errors. Native was typechecked; device visuals were not verified.
