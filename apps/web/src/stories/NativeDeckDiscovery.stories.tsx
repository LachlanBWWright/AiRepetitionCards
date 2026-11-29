import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { within } from "storybook/test";
import { NativeDeckSharingPanel } from "../../../mobile/src/components/sharing/NativeDeckSharingPanel";
import {
  deck,
  deckSharingStoryApi,
} from "../components/publishing/sharing/deck-sharing.story-fixtures";

const meta = {
  title: "Screens/Native deck discovery",
  component: NativeDeckSharingPanel,
  parameters: { nativePreview: true },
  args: {
    api: deckSharingStoryApi,
    accountId: null,
    currentArea: null,
    onReviewVersion: () => undefined,
  },
} satisfies Meta<typeof NativeDeckSharingPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PublicCatalog: Story = {
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByText(deck.title);
  },
};
