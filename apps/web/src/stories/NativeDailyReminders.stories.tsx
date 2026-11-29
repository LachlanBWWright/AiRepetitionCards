import { expect, within } from "storybook/test";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { NativeDailyReminderSettingsPanel } from "../../../mobile/src/components/account/NativeDailyReminderSettingsPanel";

const meta = {
  title: "Screens/Native daily study reminders",
  component: NativeDailyReminderSettingsPanel,
  parameters: { nativePreview: true },
  args: {
    controller: {
      settings: { enabled: false, hour: 19, minute: 30 },
      ready: true,
      busy: false,
      notice: null,
      permissionBlocked: false,
      save: () => Promise.resolve(),
      markCleared: () => undefined,
    },
  },
} satisfies Meta<typeof NativeDailyReminderSettingsPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

const controller = meta.args.controller;

export const Disabled: Story = {};
export const Scheduled: Story = {
  args: {
    controller: { ...controller, settings: { ...controller.settings, enabled: true } },
  },
};
export const PermissionBlocked: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Open device settings" })).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Enable daily reminder" }),
    ).not.toBeInTheDocument();
  },
  args: {
    controller: {
      ...controller,
      permissionBlocked: true,
    },
  },
};
export const Saving: Story = { args: { controller: { ...controller, busy: true } } };
