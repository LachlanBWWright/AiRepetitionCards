# Three button styles

Only default (solid main action), outline (secondary and toolbar actions), and destructive (red destructive actions) remain in the shared web/Electron and native button APIs. Ghost and link variants are removed, and the source audit rejects them. The obsolete inline button size is removed; multi-line row controls retain their wrapping shared layout.

Navigation examples and the ChatGPT usage destination use ordinary underlined anchors. In-app callback commands use outlined buttons. Sign-in and account-connection calls to action retain their existing anchor semantics.

Validation: root typecheck, lint, Storybook build, source limits, six control-policy regression tests and focused formatting checks pass. Twelve desktop/phone captures show only the three approved variants, outlined dialog close controls, no horizontal overflow and no browser exceptions. Native device rendering remains unverified.
