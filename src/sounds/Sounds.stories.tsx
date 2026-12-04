import type { Meta, StoryObj } from "@storybook/react-vite";
import { playSound, sounds, type SoundName } from "./index";

const meta: Meta = {
  title: "Recursos/Sonidos",
  parameters: { layout: "padded" },
};

export default meta;

export const Todos: StoryObj = {
  render: () => (
    <div className="flex min-h-screen flex-wrap content-start gap-3 bg-black p-6">
      {(Object.keys(sounds) as SoundName[]).map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => playSound(name)}
          className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-sm font-medium text-neutral-100 hover:bg-neutral-800"
        >
          ▶ {name}
        </button>
      ))}
    </div>
  ),
};
