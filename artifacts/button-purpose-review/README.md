# Button purposes and disclosures

The shared web Button exposes five variants: default (main action), outline (alternate action), ghost (quiet tool), destructive (delete/confirmation) and link (navigation). Native exposes the four action variants and uses native navigation patterns. Duplicate variant names, size aliases and native tone aliases are removed. Confirmation-dialog controls reuse the shared button styles.

The source policy inventories variants and rejects legacy/unknown types, local visual overrides, raw buttons/selects/details/summary, and action buttons with expanded state. Shared shadcn implementations and form-submit elements composed into menu items have explicit exceptions. Six policy tests pass.

Suggested-card change explanations render directly. Duplicate finder uses a shadcn dialog with direct answer comparison and focus restoration. True native disclosure sections use NativeCollapsible. Answer reveals, pagination and start/stop remain actions.

Validation: root typecheck, lint, Storybook build, formatting, source limits and control-policy checks pass. Six desktop/phone browser captures have no horizontal overflow or browser errors. Duplicate finder keyboard closing/focus restoration and direct rationale visibility pass. Native device visuals remain unverified.
