import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { SplashScreen } from "./SplashScreen";
import kstLogo from "../../assets/kst-logo.svg";

const meta: Meta<typeof SplashScreen> = {
  title: "Componentes/SplashScreen",
  component: SplashScreen,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof SplashScreen>;

function Demo() {
  const [key, setKey] = useState(0);
  const [done, setDone] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-page text-neutral-300">
      <p>La app ya cargó.</p>
      <button
        type="button"
        onClick={() => {
          setDone(false);
          setKey((k) => k + 1);
        }}
        className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600"
      >
        Volver a ver la splash
      </button>
      {!done && (
        <SplashScreen
          key={key}
          logo={<img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />}
          onFinish={() => setDone(true)}
        />
      )}
    </div>
  );
}

export const Default: Story = { render: () => <Demo /> };

export const ReducirMovimiento: Story = {
  name: "Reducir movimiento",
  render: () => <Demo />,
  parameters: {
    docs: {
      description: {
        story:
          "Activa `prefers-reduced-motion: reduce` (sistema o DevTools > Rendering). La splash aparece y desaparece al instante, sin animaciones.",
      },
    },
  },
};
