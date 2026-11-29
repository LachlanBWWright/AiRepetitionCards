import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NativeWorkspaceSearchPanel } from "../../../mobile/src/components/library/NativeWorkspaceSearchPanel";
import { mockWorkspace } from "../features/workspace/mock-data";

const meta = {
  title: "Screens/Native Workspace Search",
  component: NativeWorkspaceSearchPanel,
  parameters: { layout: "fullscreen", nativePreview: true },
  args: { workspace: mockWorkspace, initialNotebooks: [], onNavigate: () => undefined },
  globals: { viewport: { value: "recallMobile", isRotated: false } },
  decorators: [
    (Story) => (
      <main className="mx-auto w-full max-w-3xl p-4">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof NativeWorkspaceSearchPanel>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Search: Story = {};
export const CardMatches: Story = {
  args: { initialQuery: mockWorkspace.areas[0]?.cards[0]?.front.split(" ")[0] ?? "cell" },
};
export const NoMatches: Story = { args: { initialQuery: "no-matching-material" } };
