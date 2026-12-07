import type { Meta, StoryObj } from "@storybook/react-vite";
import { SoundSettings } from "./SoundSettings";

const meta: Meta<typeof SoundSettings> = {
  title: "Componentes/SoundSettings",
  component: SoundSettings,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-6 text-neutral-100">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof SoundSettings>;

export const Default: Story = {
  render: () => <SoundSettings />,
};
