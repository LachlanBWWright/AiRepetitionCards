import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { createDeckSharingApi } from "@recall/application";
import type { ModerationReport } from "@recall/contracts";
import { Effect } from "effect";
import { OperatorModerationPanel } from "./OperatorModerationPanel";

const report = {
  id: "00000000-0000-4000-8000-000000000101",
  deckId: "00000000-0000-4000-8000-000000000102",
  versionId: "00000000-0000-4000-8000-000000000103",
  title: "Cell biology foundations",
  reason: "copyright",
  message: "The microscopy images on three cards appear to come from a commercial atlas.",
  status: "open",
  createdAt: "2026-10-12T09:30:00.000Z",
} satisfies ModerationReport;

function mockApi(reports: readonly ModerationReport[], status = 200) {
  return createDeckSharingApi((request) =>
    Effect.succeed({
      status,
      body:
        request.method === "GET" ? { schemaVersion: 1, reports } : { schemaVersion: 1, ok: true },
    }),
  );
}

const meta = {
  title: "Screens/Operator moderation",
  component: OperatorModerationPanel,
  parameters: { layout: "fullscreen" },
  args: { api: mockApi([report]) },
} satisfies Meta<typeof OperatorModerationPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OpenReport: Story = {
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("heading", { name: report.title });
  },
};
export const EmptyQueue: Story = {
  args: { api: mockApi([]) },
  play: async ({ canvasElement }) => {
    await within(canvasElement).findByRole("heading", { name: "No reports" });
  },
};
export const AccessDenied: Story = {
  args: { api: mockApi([], 403) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await canvas.findByText(/Operator access is unavailable/);
    await expect(canvas.queryByText(/open reports/)).not.toBeInTheDocument();
    await expect(canvas.queryByRole("heading", { name: "No reports" })).not.toBeInTheDocument();
  },
};
export const LoadingQueue: Story = {
  args: { api: createDeckSharingApi(() => Effect.never) },
};
export const ResolveReport: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Resolve report" }));
    await expect(await canvas.findByRole("button", { name: "Reopen report" })).toBeVisible();
  },
};

export const HideDeck: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole("button", { name: "Deck visibility" }));
    const hide = canvas.getByRole("button", { name: "Hide deck" });
    await expect(hide).toBeDisabled();
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Moderation reason/ }),
      "Reported images are under review.",
    );
    await userEvent.click(hide);
    await expect(await canvas.findByText("Last action: hidden")).toBeVisible();
  },
};
