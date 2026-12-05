import type { Meta, StoryObj } from "@storybook/react-vite";
import { PortalPage } from "./PortalPage";
import { kstPortal, studioPortal } from "./PortalPage.demo";

const meta: Meta<typeof PortalPage> = {
  title: "Plantillas/PortalPage",
  component: PortalPage,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof PortalPage>;

/** KST-DEVs en rojo */
export const KST: Story = { args: { ...kstPortal, onLogin: () => console.log("Acceder") } };

/** Cliente ficticio en dorado, con todas las secciones */
export const EstudioDorado: Story = { args: { ...studioPortal, onLogin: () => console.log("Acceder") } };
