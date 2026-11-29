import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { DeckSharingPanel } from "./DeckSharingPanel";
import { deckId, deckSharingStoryApi } from "./deck-sharing.story-fixtures";

const meta = {
  title: "Screens/Deck Sharing",
  component: DeckSharingPanel,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <main className="mx-auto min-h-screen max-w-7xl bg-background p-6 sm:p-10">
        <Story />
      </main>
    ),
  ],
  args: { api: deckSharingStoryApi, onReviewVersion: () => undefined, onOpenDeck: () => undefined },
} satisfies Meta<typeof DeckSharingPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Discover: Story = {};
export const OwnerManagement: Story = { args: { initialDeckId: deckId } };
