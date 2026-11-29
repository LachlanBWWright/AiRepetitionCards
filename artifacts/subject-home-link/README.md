# Subject home link

Replaced the filled Home / Subjects control with a shared underlined text anchor in subject headers and the library toolbar. Its real destination is /subjects. Ordinary clicks retain application navigation; modifier clicks keep standard browser link behaviour. Tutor/Improve headers use the same link with the shorter Subjects label.

The previous button-colour browser check now verifies link semantics, destination, transparent background, underline, and returning to Your subjects. All seven targeted browser checks pass. Workspace typechecks, lint, Storybook build, source limits, and the control audit pass. Phone and desktop captures have no overflow or browser errors. Web/Electron share this component; native keeps its existing navigation pattern.
