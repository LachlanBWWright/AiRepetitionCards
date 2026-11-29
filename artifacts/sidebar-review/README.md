# Sidebar layout repair

The web/Electron collapsed sidebar is now a 64px icon rail. Header, navigation, and footer controls align to its center; menu rows are 40px high. Home text, counts, section headings, and expanded sync paragraphs no longer squeeze into the rail. Subject initials replace count-only dots when collapsed, with full accessible names and shared tooltips. Expanded subjects retain due counts and labels.

The sync component remains mounted and running while collapsed. A compact sync-status control expands the sidebar to reveal its recovery UI; read-only/save notices similarly remain available through a compact indicator. Mobile uses full labels in its shared shadcn drawer, including after collapsing on desktop. Logo navigation and sidebar expansion remain separate controls.

A dedicated collapsed Storybook fixture includes an ownership-recovery state so hidden footer details are covered. Two browser regressions pass: rail geometry, visible text, accessible labels, tooltips, account menu, expand/collapse, and mobile drawer/navigation. Workspace typechecks, lint, Storybook build, source limits, and control audit pass. Final captures cover collapsed, expanded, and mobile states with no horizontal overflow or browser errors. Native uses its existing separate navigation; no native sidebar was introduced.
