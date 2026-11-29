import { expect, userEvent, within } from "storybook/test";
import { useCallback, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "@recall/ui-web";
import { NativeWorkspaceAuthoringPanel } from "../../../mobile/src/components/authoring/NativeWorkspaceAuthoringPanel";
import { mockWorkspace } from "../features/workspace/mock-data";
import { createAssessmentId, type Assessment, type Workspace } from "@recall/domain";
import { Effect, Either } from "effect";
import {
  applyWorkspaceAuthoringCommand,
  retainLibraryDraft,
  discardLibraryDraft,
  toggleCardFlag,
  type LibraryDraft,
} from "@recall/application";
import { useLibraryNotes } from "../../../mobile/src/hooks/use-library-notes";
import { createBrowserLibraryNotesStore } from "../lib/library-notes-store";
const storyWorkspace: Workspace = mockWorkspace;
const importedTags = [
  "cells, tissues",
  'say "ATP"',
  "  source label  ",
  "source\ncategory",
  "imported:" + "x".repeat(90),
];
const sampleCloze = {
  text: "Mitochondria produce {{c1::ATP::energy molecule}}.",
  deletionIndex: 1,
};
function withImportedTags(card: Assessment): Assessment {
  return { ...card, tags: importedTags };
}
function withSampleCloze(card: Assessment): Assessment {
  return { ...card, cloze: sampleCloze, tags: ["cell-biology", "energy"] };
}
function conflictingCardCopy(card: Assessment): Assessment {
  return {
    ...card,
    id: createAssessmentId("00000000-0000-4000-8000-000000000908"),
    back: "A conflicting answer.",
  };
}
const importedTagsWorkspace: Workspace = {
  ...storyWorkspace,
  areas: storyWorkspace.areas.map((area, index) =>
    index !== 0
      ? area
      : {
          ...area,
          tags: importedTags,
          cards: area.cards.map((card, cardIndex) =>
            cardIndex === 0 ? withImportedTags(card) : card,
          ),
        },
  ),
};
const clozeWorkspace: Workspace = {
  ...storyWorkspace,
  areas: storyWorkspace.areas.map((area, index) =>
    index !== 0
      ? area
      : {
          ...area,
          cards: area.cards.map((card, cardIndex) =>
            cardIndex === 0 ? withSampleCloze(card) : card,
          ),
        },
  ),
};
const meta = {
  title: "Screens/Native Workspace Authoring",
  component: NativeWorkspaceAuthoringPanel,
  parameters: { layout: "fullscreen" },
  args: {
    workspace: storyWorkspace,
    activeAreaId: storyWorkspace.areas[0]?.id ?? null,
    createId: () => "00000000-0000-4000-8000-000000000901",
    onCommand: (): Promise<{ ok: boolean; message: string }> =>
      Promise.resolve({
        ok: true,
        message: "Saved on this device (mock).",
      }),
  },
  globals: { viewport: { value: "recallMobile", isRotated: false } },
  decorators: [
    (Story) => (
      <main data-native-preview className="min-h-[844px] bg-background p-4 text-foreground">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof NativeWorkspaceAuthoringPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const CardLibrary: Story = {};
export const EmptyLibrary: Story = {
  args: {
    workspace: { ...storyWorkspace, areas: [] },
    activeAreaId: null,
    initialEditor: "create-area",
  },
};
export const BasicCardEditor: Story = { args: { initialEditor: "edit-card" } };
export const ImportedCardTags: Story = {
  args: { workspace: importedTagsWorkspace, initialEditor: "edit-card" },
};
export const ImportedAreaTags: Story = {
  args: { workspace: importedTagsWorkspace, initialEditor: "settings" },
};
export const ClozeCardEditor: Story = {
  args: { workspace: clozeWorkspace, initialEditor: "edit-card" },
};
export const AreaMetadataAndObjectives: Story = { args: { initialEditor: "settings" } };
export const RenameArea: Story = { args: { initialEditor: "edit-area" } };
export const ConfirmAreaDeletion: Story = { args: { initialEditor: "delete-area" } };
export const ConfirmCardDeletion: Story = { args: { initialEditor: "delete-card" } };
export const PersistenceFailure: Story = {
  args: {
    initialEditor: "edit-card",
    initialMessage: "This change could not be saved. Your draft remains here; try again.",
    onCommand: () =>
      Promise.resolve({
        ok: false,
        message: "Storage is unavailable. Your draft remains here.",
      }),
  },
};
export const SavingDisabled: Story = {
  args: {
    initialEditor: "edit-card",
    disabled: true,
    disabledReason: "A workspace change is saving. Wait before editing another item.",
  },
};

export const ReviewRetentionDefault: Story = {
  args: {
    initialEditor: "scheduler",
    workspace: { ...storyWorkspace, schedulerSettings: { requestRetention: 0.9 } },
  },
};
export const ReviewRetentionHigh: Story = {
  args: {
    initialEditor: "scheduler",
    workspace: { ...storyWorkspace, schedulerSettings: { requestRetention: 0.97 } },
  },
};
export const ReviewRetentionSaveFailure: Story = {
  args: {
    initialEditor: "scheduler",
    workspace: { ...storyWorkspace, schedulerSettings: { requestRetention: 0.97 } },
    initialMessage:
      "Review settings could not be saved. Your target remains in this draft; try again.",
    onCommand: () =>
      Promise.resolve({
        ok: false,
        message: "Storage is unavailable. Your retention draft remains here.",
      }),
  },
};
export const ObjectiveFilteredLibrary: Story = {
  args: { initialObjectiveFilter: `title:${storyWorkspace.areas[0]?.cards[0]?.objective ?? ""}` },
};
export const CombinedSearchAndObjectiveFilter: Story = {
  args: {
    initialObjectiveFilter: `title:${storyWorkspace.areas[0]?.cards[0]?.objective ?? ""}`,
    initialSearch: "ATP",
  },
};

export const DuplicateCards: Story = {
  args: {
    initialShowDuplicates: true,
    workspace: {
      ...storyWorkspace,
      areas: storyWorkspace.areas.map((area, index) =>
        index === 0 && area.cards[0]
          ? {
              ...area,
              cards: [...area.cards, conflictingCardCopy(area.cards[0])],
            }
          : area,
      ),
    },
  },
};

export const NewCardDraft: Story = {
  args: { initialEditor: "basic", createId: () => crypto.randomUUID() },
};
export const ActiveCardFormatting: Story = {
  args: NewCardDraft.args ?? {},
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const question = canvas.getByRole("textbox", { name: "Question" });
    const answer = canvas.getByRole("textbox", { name: "Answer" });
    await expect(canvas.queryByRole("button", { name: "Bold" })).not.toBeInTheDocument();
    await userEvent.click(question);
    await userEvent.type(question, "What do mitochondria produce?");
    await expect(canvas.getByRole("button", { name: "Bold" })).toBeVisible();
    await userEvent.click(answer);
    await userEvent.type(answer, "ATP");
    await expect(canvas.getAllByRole("button", { name: "Bold" })).toHaveLength(1);
    await expect(canvas.getByRole("button", { name: "Save card" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Cancel editing" })).toBeVisible();
  },
};
export const PendingSaveInteraction: Story = {
  args: { initialEditor: "edit-card" },
  render: function PendingSave(args) {
    const [release, setRelease] = useState<(() => void) | null>(null);
    return (
      <>
        <NativeWorkspaceAuthoringPanel
          {...args}
          onCommand={() =>
            new Promise((resolve) => {
              setRelease(() => () => {
                resolve({ ok: true, message: "Saved." });
                setRelease(null);
              });
            })
          }
        />
        {release && (
          <Button type="button" onClick={release}>
            Complete mock save
          </Button>
        )}
      </>
    );
  },
};

export const LibraryWorkflows: Story = {
  render: function LibraryWorkflows(args) {
    const [workspace, setWorkspace] = useState(storyWorkspace);
    const [activeAreaId, setActiveAreaId] = useState<string | null>(
      storyWorkspace.areas[0]?.id ?? null,
    );
    const [store] = useState(() => createBrowserLibraryNotesStore("native-library-story"));
    const notes = useLibraryNotes(store);
    const updateNotes = notes.update;
    const retain = useCallback(
      (draft: LibraryDraft) => {
        updateNotes((current) => retainLibraryDraft(current, draft));
      },
      [updateNotes],
    );
    const discard = useCallback(
      (key: string) => {
        updateNotes((current) => discardLibraryDraft(current, key));
      },
      [updateNotes],
    );
    return (
      <NativeWorkspaceAuthoringPanel
        {...args}
        workspace={workspace}
        activeAreaId={activeAreaId}
        createId={() => crypto.randomUUID()}
        notes={notes.notes}
        notesLoaded={notes.loaded}
        onRetainDraft={retain}
        onDiscardDraft={discard}
        onFlushDraft={notes.flush}
        onSelectDeck={setActiveAreaId}
        onFlag={(id) => {
          notes.update((current) => toggleCardFlag(current, id));
        }}
        onCommand={async (command, baseline) => {
          const result = await Effect.runPromise(
            Effect.either(applyWorkspaceAuthoringCommand(workspace, command, new Date(), baseline)),
          );
          if (Either.isLeft(result)) return { ok: false, message: result.left.message };
          setWorkspace(result.right.workspace);
          if (result.right.selectedAreaId) setActiveAreaId(result.right.selectedAreaId);
          return { ok: true, message: result.right.message };
        }}
      />
    );
  },
};
