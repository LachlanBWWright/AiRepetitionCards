# Frontend design review

The [second design review](frontend-design-review-round-2.md) supersedes this
pass's design assessment. The initial fixes passed behavior checks but left
substantial composition and workflow problems.

This pass applies the `frontend-design` skill to the study workspace: Home,
subject navigation, the card library, authoring, review, tutor conversations,
account/file tools, and their React Native counterparts.

## Direction

Recall is a workspace for repeated study and card authoring. The interface should
make the next study action clear and keep the learner’s question, answer, and
conversation readable. It does not need decorative dashboards or extra metrics.

The existing palette stays coherent across clients: paper `#0a1020`, surface
`#111a2c`, ink `#e6edf8`, muted text `#98a8c0`, borders `#293950`, and action blue
`#2563eb`. Blue fill marks the main action within a task. Tools and alternatives
use the shared secondary style; explicit destructive actions use destructive.

Geist remains the web/Electron UI face, with 30–36px page headings, 18–20px section
headings, 14–15px interface/body text, and larger review content. Native uses its
platform UI font and the shared native text styles. Subject navigation and card
questions need readable text rather than another block of primary buttons.

```text
Home:      title + creation tools
           daily review + primary start action
           search + sort
           subject name / due state / quiet activities

Subject:   title + activity choice
           section tabs
           primary card creation + secondary practice tools
           search / filter / quiet overflow
           readable, selectable card rows

Tutor:     subject header
           conversation (scrolls)
           composer (stays at the bottom)
```

The first layout review rejected treating every row as another primary-action
cluster. The implemented version gives daily review a clear starting point and
uses navigation links for Tutor/Improve. It also keeps empty Home free of review
and filter controls until there are subjects to work with.

## Findings and changes

| Area                    | Finding                                                                                                           | Change                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Home                    | The main study action competed with blue Review buttons in every row.                                             | One daily-review entry point; row review actions are secondary.                                                            |
| Subject rows            | Three boxed commands obscured the subject and due state.                                                          | More readable titles; Tutor and Improve use real navigation links with modifier-click support.                             |
| Empty Home              | No-data screens showed a disabled review button, empty filters, and duplicate creation calls to action.           | A direct first-subject action; no irrelevant review/filter controls. Search misses offer Clear search.                     |
| Sidebar                 | Group labels were 10px with tracking, and the add-subject target was only 20px.                                   | Normal 12px labels and a 32px compact target.                                                                              |
| Card library            | Blue overflow menus and practice tools competed with Add card.                                                    | Secondary tools/menus; Add card remains primary.                                                                           |
| Phone card table        | A 420px minimum table width forced sideways scrolling.                                                            | Fixed table columns, wrapping questions, and visible selection/action columns.                                             |
| Native card rows        | Content looked like primary commands; selection labels were black on navy and occupied a separate full row.       | Readable selection indicators alongside left-aligned content; secondary edit/menu controls.                                |
| Native bulk actions     | Selection/edit tools all appeared primary, and status text could be unreadable.                                   | Secondary tools, explicit destructive deletion, readable status text.                                                      |
| Authoring               | The alternate shared-note workflow occupied a separate row before required fields.                                | A compact header tool with a shorter label; question/answer remain the main body.                                          |
| Review                  | Native rating labels and delays had conflicting row/column styles.                                                | A shared rating layout; compact padding keeps all four choices usable on phones.                                           |
| Tutor                   | A wrapper broke flex sizing and left the composer floating above unused space.                                    | The flex chain is preserved; conversation scrolls above the composer. Native assistant messages render portable rich text. |
| Account and files       | Export/import/sign-out alternatives were styled as primary actions.                                               | Quiet secondary file/account tools; explicit deletion remains destructive. Backup save and restore have distinct priority. |
| Preview fidelity        | Storybook omitted the real web fonts; several native previews used a cream background without NativeWind styling. | Real local fonts, explicitly marked native renderers, matching dark surfaces, and native JSX interop.                      |
| Native notebook preview | The browser fixture attempted device SQLite reads and displayed storage failures instead of proposals.            | Storybook uses a schema-validating in-memory adapter; production storage is unchanged.                                     |

## Verification and limits

The focused Storybook suite passes 53 browser checks covering navigation, phone
layouts, authoring, review assistance, native workflows, and spacing. The bounded
capture set contains 40 desktop/phone screenshots across 20 stories, with no
horizontal overflow or renderer errors recorded in its manifest.

Previews render actual application/shared components with deterministic sample
data. They are not replacement mockups. Native screenshots use React Native Web;
they do not verify iOS/Android layout, screen readers, native keyboards, or SQLite.
The notebook adapter is a Storybook-only service mock and keeps application schema
validation and write guards.

The bounded capture workflow can reuse an already-built Storybook server:

```sh
RECALL_STORYBOOK_URL=http://127.0.0.1:6129 \
RECALL_SCREENSHOT_GROUP=design-review/after \
RECALL_SCREENSHOT_STORIES=screens-recall-dashboard--explore,review-study-layout--native \
pnpm screenshots
```

Each capture records its story ID, viewport, horizontal overflow, and renderer
errors in `artifacts/design-review/after/manifest.json`. Its README lists only the
captured stories. Use the regular `pnpm screenshots` workflow for the whole catalog.
