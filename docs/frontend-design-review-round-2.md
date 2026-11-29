# Frontend design review, second pass

## Verdict

The current interface still fails the design brief. The first pass corrected some
affordances and overflow, but mostly restyled the same composition. Passing browser
checks established behavior; it did not establish design quality.

This is a review of the current components and the 40 screenshots in
`artifacts/design-review/after`. Those are Storybook fixtures, including React
Native Web, not running-app or physical-device evidence. No application UI was
changed in this review.

## Prioritized findings

### High: Native authoring never enters a focused editing state

Evidence: `screens-native-workspace-authoring--new-card-draft.png`.
`NativeWorkspaceAuthoringPanel.tsx:22–39` composes workspace creation, history,
deck controls, note authoring, the card editor, and the entire library in one view.
The screenshot shows New subject, history, duplicates, Add card, shared notes,
another Add card heading, the form, then the library. Starting an edit adds a form
to an administrative page rather than taking the learner into an editing task.

Change: present an editor route or native sheet with subject context, question,
answer, optional details, and save/cancel. Hide the underlying creation and library
controls while editing; preserve the draft and restore the library position on
return. Keep those behaviors equivalent to the web dialog. This is a workflow
composition change, not a button variant change.

### High: Native tutor proposals do not look editable or clearly unsaved

Evidence: `native-tutor-proposal-approval.png`.
`NativeTutorPanelProposalEditor.tsx:103–125` uses paper-colored inputs on a
paper-colored parent with no visible labels or boundaries. Accessibility labels
exist, but sighted users see two ordinary paragraphs. The small Suggested card
heading does not communicate the editing task or its save boundary.

Change: a distinct proposal editor with visible Question and Answer labels,
shared input surfaces, multiline sizing, focus/read-only states, and a persistent
"Not saved" status until approval succeeds. Keep approval and duplicate checks.
The primary action should name the result, such as Add card to Cell biology.

### High: Native tutor combines several competing tasks

Evidence: `native-tutor-proposal-approval.png`.
`NativeKnowledgeNotebookPanel.tsx:95–107,151–177` and
`NativeTutorPanelConversation.tsx:52–115` put mode buttons, notebook creation,
conversation, two different input/actions, quiz tools, and proposals into the same
vertical flow. A Start tutor practice action is visible above an already active
conversation/proposal. Both Ask and Check appear without a strong distinction
between asking a question and answering the tutor. Body text is only 13px here.

Change: make the selected task explicit. Conversation gets a transcript and one
composer; practice gets the current exercise and answer action; suggestions get a
proposal review/editor. Keep the other capabilities reachable through shared
navigation, but do not render their entire control sets together. Use at least
16px for learner-facing conversation and editable prose by default.

### High: Phone subject chrome pushes the cards below the working area

Evidence: `screens-recall-dashboard--library-deck-detail-phone.png`, 390px wide.
The first card question starts approximately 690px down the captured page.
Breadcrumb, title, activity selector, counts, Review/Manage, section tabs, Card
library heading, creation/activity actions, search, and objective filters all
precede it. The Cards tab and Card library heading repeat the current location.

Sources: `RecallSubjectHeader.tsx:26–75`, `RecallSubjectOverview.tsx:23–45`,
`RecallSubjectActivityDialog.tsx:29–43`.

Change: one compact subject header with due state and Review, one section
navigation, then a card toolbar with search and Add card. Put less frequent
activity/filter tools behind named shared menus/sheets. Keep applied filters
visible and removable. At 390×844, show at least two short fixture questions in
the first viewport at default text size; separately test long titles and larger
text rather than forcing them into that density target.

### Medium: Home repeats information instead of establishing a clear study entry

Evidence: `screens-recall-dashboard--explore.png` and its phone capture.
The same due count appears in the sidebar, subtitle, and review panel. Every
subject repeats Review/Tutor/Improve, including a disabled Review button for a
subject with nothing due. On phones those command rows consume almost as much
space as the subject information. The review panel adds generic explanatory copy
and another full-width bordered region without revealing anything about the
material the person will study.

Sources: `RecallDashboardHome.tsx:65–107`, `DailyReviewSummary.tsx:16–32`,
`RecallSubjectRow.tsx:42–78`.

Change: one concise study entry next to the page heading, then subjects as
readable destinations with due state. Keep a direct Review shortcut for due
subjects; move other activities into the subject destination or a named menu.
For nothing due, show the status instead of a disabled command. Do not fill the
remaining desktop space with invented charts or metrics.

### Medium: Widening Add card did not turn it into a coherent writing surface

Evidence: `card-add-media.png` and `card-add-media-phone.png`.
The wider dialog is useful, but Card type is detached above two equally large
textareas, each with its own seven boxed formatting commands. Question/answer,
formatting, appearance, and shared notes still read as a collection of controls.
Three loosely named disclosure rows occupy the bottom. The default 14px prose
looks small inside the enlarged writing space.

Sources: `RecallDashboardCardPromptFields.tsx:41–89`,
`CardEditorHeader.tsx:14–23`, `RecallDashboardCardEditor.tsx:166–193`.

Change: make Question and Answer the clear reading/writing pair, with 16–18px
editable prose and useful initial height rather than identical large boxes.
Keep formatting associated with the active field using a reusable editor toolbar
whose keyboard behavior is preserved. Put card type beside the title on desktop,
and separate learning content from optional organization/media and presentation
settings. Keep the requested wide desktop dialog and the existing clear footer.

### Medium: Card help is a menu of four heavy panels before it provides help

Evidence: `knowledge-review-assistance--dialog-preview-phone.png`.
Four equally weighted, multi-line option cards dominate the dialog. A context
panel sits inside the dialog, followed by another heading and a long policy note.
On a phone this makes the learner scan a near-screenful of interface to request
one explanation. The hierarchy gives all four tasks equal prominence regardless
of intent.

Sources: `ReviewHelpOptions.tsx:23–50`, `ReviewRepairPanel.tsx:56–69`.

Change: lead with compact card context and Explain this; expose the three repair
actions as concise alternatives. Once requested, let the explanation or proposal
become the main content. Retain the paused-review indication and explicit approval
boundary, but do not repeat long policy copy in every state.

### Medium: Review content still competes with a large administrative frame

Evidence: `review-study-layout--long-answer.png` and the native phone version.
The answer sits within a large rounded administrative panel with counts, three
tools, dividers, a rating prompt, four controls, and another rating glossary.
All of this uses similar surface and text treatments. The text is readable, but
the screen has little distinction between studying content and managing a card.
After reveal the question is replaced entirely, so the learner cannot refer back
to it without other UI.

Source: `ReviewCard.tsx:122–164,191–205`.

Change: center the visual hierarchy on the actual study face. Keep session status
and card tools outside its reading region. After reveal, offer compact question
context above the answer. Keep the four ratings equal in weight; no default
highlight should steer assessment. Make the glossary available on demand and
preserve scheduling, gestures, shortcuts, and user-selected card appearance.

## Revised direction before implementation

Recall is for people turning difficult material into durable recall. Its visual
identity should come from the question/answer pair and the act of revealing an
answer. The administrative shell should be quiet around that material.

### Compact tokens

Proposed, not applied:

- Workspace navy `#0A1020`: surrounding application canvas.
- Tool surface `#152135`: input/tool regions, not every content grouping.
- Study face `#F5F8FC`: cool, light surface reserved for the actual recall card.
- Shell ink `#E6EDF8`: primary text on dark surfaces; navy becomes ink on the face.
- Action blue `#4F83F1`: focused actions and focus indication, not reading emphasis.
- Structure `#34435A`: boundaries where they distinguish interaction or ownership.

Type: Geist for navigation and commands; proposed Source Serif 4 for default
study prose, with Geist Mono for code. Serif study prose must be trialed with
real biology, language, and Rust cards before adoption, bundled on native, and
never override a user's selected card presentation. It is an option to evaluate,
not an excuse to add display typography to headings. UI labels stay sentence case.
Use a restrained scale: 12px incidental metadata, 14px commands, 16–18px editable
and conversational text, 22–28px study text, 28–32px page titles. Reading width
should generally stay within 60–72 characters.

### Layout comparisons

Rejected: keep the dashboard and make more buttons secondary. This is what the
first pass effectively did; it leaves the same decisions and nested chrome.

Chosen: task-focused study workspace, with a single active learning task and
progressive access to management tools. All prose and labels are left aligned;
the study canvas may be centered in the available space without centering prose.

```text
Home
  Your subjects                         Review 3 cards
  Find a subject                        Sort
  Cell biology          2 due            Review
  Spanish               1 due            Review
  Linear algebra        Nothing due

Subject, phone
  Subjects
  Cell biology          Review 2
  Cards   Materials   Progress
  Search cards          Add card   Tools
  Actual questions

Editing, native
  Cancel       Add card              Save
  Cell biology
  Question
  Writing area + associated formatting
  Answer
  Writing area + associated formatting
  Optional details

Review
  Subject / session status                    Tools
  [ study face: question, then answer/context ]
  Again        Hard        Good        Easy
```

### Critique of this direction

A pale surface and serif alone would be another template. Revise the idea so the
light surface is reserved for the actual recall face; do not recolor Home,
settings, every dialog, or every row as paper. Spend visual boldness on the
revealable study material. No paper texture, decorative numbering, display-serif
headlines, gradients, fake statistics, or automatic entrance animations.

The main improvement is task separation and reduced chrome, even if font and
surface trials are rejected. The design must still work with user-specified card
colors and fonts. Compare real task states, not only empty forms, before deciding
the visual treatment succeeds.

## Implementation order and acceptance

1. Isolate native editing and tutor/proposal tasks; add visible form affordances.
2. Compress subject navigation/toolbars and Home's repeated commands.
3. Refine authoring and card help around their actual content.
4. Trial the study-face treatment, including question/answer reveal and ratings.

Use actual components in Storybook. Capture desktop, 390px and 320px states,
including populated and long content, busy/failed saves, duplicate approval,
offline AI, and larger text. Native needs keyboard-open and safe-area checks on a
simulator/device; React Native Web cannot prove those. Electron and Next.js must
share the web composition. Keep imported text and AI changes validated and
explicitly approved.

Review each screenshot for how quickly it exposes the material and the next
action. Browser tests remain regression evidence. Neither a screenshot count nor
a passing test suite is a substitute for that critique.
