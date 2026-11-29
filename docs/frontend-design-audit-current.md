# Recall frontend design audit

Storybook previews use mock data and services. Native screenshots use React Native Web. Electron shares the dashboard components with Next.js. This audit used the shared components and source inspection at their platform entry points. Native OS integrations and running-app navigation were outside screenshot verification.

## Findings

### High — Deck moderation reports an empty queue when access is denied

The denied screen still presents “0 open reports” and “No reports.” Operators cannot distinguish a verified empty queue from an unreadable one at a glance. Reserve the count and empty state for a successful fetch.

![Deck moderation reports an empty queue when access is denied](../artifacts/frontend-audit-current/screens-operator-moderation--access-denied-390.png)

### Medium — Deck discovery makes a result look like a primary action

The result tile uses the same saturated blue as Search and gives the title, version, tags, and visibility similar visual weight. At catalog scale it will be hard to scan. Give the title and study topic priority, show level and card count as supporting information, and reserve the strong fill for an action.

![Deck discovery makes a result look like a primary action](../artifacts/frontend-audit-current/screens-deck-sharing--discover-1440.png)

### Medium — The phone subject page makes learners pass several toolbars to reach cards

The subject picker, review and manage actions, section navigation, activity and creation actions, search, and objective filter occupy roughly the first 500 pixels at 390px. Keep Review and Add card close to the subject title and group secondary tools so more questions are visible on arrival.

![The phone subject page makes learners pass several toolbars to reach cards](../artifacts/frontend-audit-current/screens-recall-dashboard--library-deck-detail-mobile-390.png)

### Medium — Native card authoring repeats formatting controls before the learner can save

The focused editor gives Question and Answer equal blank surfaces, two persistent formatting rows, and separate Preview controls. Optional sections continue below them. Show formatting for the active field and keep Save and Cancel within reach when the keyboard opens. Confirm keyboard behavior on a device.

![Native card authoring repeats formatting controls before the learner can save](../artifacts/frontend-audit-current/screens-native-workspace-authoring--new-card-draft-390.png)

### Medium — Moderation gives report resolution and deck visibility similar emphasis

Raw identifiers and dot-separated metadata dominate the report, while Resolve report, Hide deck, and Restore deck sit close together. Put the report reason, message, and current status first. Group the visibility action with its consequence and keep identifiers available for support.

![Moderation gives report resolution and deck visibility similar emphasis](../artifacts/frontend-audit-current/screens-operator-moderation--open-report-390.png)

### Low — Native reminder recovery sits behind an accordion

The permission-blocked preview still leads with Enable daily reminder. The recovery message appears lower on the page and opening device settings takes an additional expansion. Place the permission action next to the message and return the learner to the time they selected.

![Native reminder recovery sits behind an accordion](../artifacts/frontend-audit-current/screens-native-daily-study-reminders--permission-blocked-390.png)

### Low — The malformed share-link action blends into the explanation

The only recovery action looks like another line of body text. Use the shared link or button treatment so the workspace action is easy to identify and has a clear focus state.

![The malformed share-link action blends into the explanation](../artifacts/frontend-audit-current/screens-invalid-share-link--malformed-link-390.png)

## Storybook coverage

| Area                                    | Reviewed coverage                                                                                                    |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Subjects, search, library and authoring | Dashboard routes and native panels, filters, drafts, duplicates, history, media, cloze and occlusion                 |
| Review, scheduling and insights         | Reveal and rate, saving and retry, caught-up, history, statistics, activities and native study controls              |
| Tutor and study materials               | Web and native conversation, practice, proposal approval, usage limits, materials, notebook and external AI handover |
| Account and platform settings           | Sign-in, account ownership, deletion, sync recovery, AI connection, budgets, and reminders                           |
| Import and sharing                      | Anki and portable transfer, backup, public discovery, releases, access failures, updates and operator moderation     |

The native tutor now lives inside Subject. The two obsolete shell stories targeted a removed top-level route and have been removed from Storybook and its capture catalog. The native tutor component stories remain. Native Home now renders the production subject browser with populated and empty workspaces. Public deck discovery uses the production native panel. The native shell fixture still composes legacy panels in several tabs. Coverage at the current route level needs the full Subject workspace, including Tutor and Improve. Native OS behavior, Electron IPC, real authentication and backend operations require separate integration verification.

The screenshot set covers desktop and phone viewport sizes. Visual findings above were checked against the corresponding rendered states and application components.
