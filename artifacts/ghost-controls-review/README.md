# Limited ghost controls

Ghost styling is restored for compact close controls in shared dialogs/sheets and the custom card, subject, import, and sharing views, plus the AI context-usage indicator. Enabled text remains white, with a transparent resting background and subtle hover feedback. Ordinary actions and text cancel buttons remain primary or destructive. The native shared primitive supports the same close-control exception.

The source audit rejects ghost on ordinary actions, submit buttons, and general toolbar controls, including dynamic variant expressions. The supported exceptions require a compact close control or the usage-meter component. The backup Storybook fixture now supports real closing instead of ignoring its change callback; a measured-usage story covers the indicator.

Validation: seven policy tests and two browser regressions pass. The browser checks transparent styling, keyboard modal dismissal, and usage-popover content. Workspace typechecks, lint, Storybook build, source limits, and the control audit pass. Captures at 390px and 1440px show no overflow or browser errors. Native was typechecked; device visuals were not verified.
