import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { InvalidShareLink } from "./InvalidShareLink";

const meta = {
  title: "Screens/Invalid share link",
  component: InvalidShareLink,
} satisfies Meta<typeof InvalidShareLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MalformedLink: Story = {};
