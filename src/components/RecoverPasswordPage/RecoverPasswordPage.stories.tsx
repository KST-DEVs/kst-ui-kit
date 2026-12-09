import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RecoverPasswordPage } from "./RecoverPasswordPage";
import kstLogo from "../../assets/kst-logo.svg";

const meta: Meta<typeof RecoverPasswordPage> = {
  title: "Plantillas/RecoverPasswordPage",
  component: RecoverPasswordPage,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof RecoverPasswordPage>;

/** Demo: cualquier correo válido muestra la confirmación */
function Demo() {
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  return (
    <RecoverPasswordPage
      logo={<img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />}
      loading={loading}
      sent={!!sentTo}
      sentTo={sentTo}
      onBack={() => console.log("Volver al login")}
      onSubmit={(email) => {
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          setSentTo(email);
        }, 900);
      }}
    />
  );
}

export const Default: Story = { render: () => <Demo /> };

export const Confirmacion: Story = {
  args: {
    logo: <img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />,
    sent: true,
    sentTo: "usuario@empresa.com",
    onBack: () => {},
    onSubmit: () => {},
  },
};
