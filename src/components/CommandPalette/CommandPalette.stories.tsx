import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { CommandPalette, buildModuleCommands, useCommandShortcut } from "./CommandPalette";
import type { AppModule } from "../AppLayout/SidebarNav";
import { ToastProvider, useToast } from "../Toast/Toast";

const meta: Meta = {
  title: "Componentes/CommandPalette",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="flex min-h-screen items-center justify-center bg-page p-8">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

const modules: AppModule[] = [
  { id: "general", label: "General", screens: [{ id: "notificaciones", label: "Notificaciones" }] },
  {
    id: "seguridad",
    label: "Seguridad",
    screens: [{ id: "usuarios", label: "Usuarios", actions: [{ id: "cambiar-pass", label: "Cambiar contraseñas" }] }],
  },
  { id: "configuracion", label: "Configuración" },
];

function Demo() {
  const [open, setOpen] = useState(true);
  const toast = useToast();
  useCommandShortcut(() => setOpen((v) => !v));
  const avisar = (title: string, text: string) => toast({ type: "info", title, text });

  const items = buildModuleCommands(modules, {
    onSelectModule: (m) => avisar("Abrir módulo", m),
    onSelectScreen: (m, s) => avisar("Abrir pantalla", `${m} › ${s}`),
    onAction: (m, s, a) => avisar("Acción", [m, s, a].filter(Boolean).join(" › ")),
  });

  return (
    <div className="text-center text-neutral-400">
      <p>
        Presiona <kbd className="rounded-md border border-neutral-700 px-1.5 py-0.5 text-neutral-200">Ctrl K</kbd> para abrir la búsqueda rápida
      </p>
      <CommandPalette open={open} onClose={() => setOpen(false)} items={items} />
    </div>
  );
}

export const PorDefecto: Story = {
  render: () => <Demo />,
  play: async ({ step }) => {
    const dialog = await screen.findByRole("dialog", { name: "Búsqueda rápida" });
    const input = within(dialog).getByRole("combobox");

    await step("Escribe y filtra los resultados", async () => {
      await userEvent.type(input, "notif");
      await expect(within(dialog).getByRole("option", { name: /Notificaciones/ })).toBeInTheDocument();
      await expect(within(dialog).queryByRole("option", { name: /Usuarios/ })).not.toBeInTheDocument();
    });

    await step("Abre el resultado con Enter y avisa con un toast", async () => {
      await userEvent.keyboard("{Enter}");
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Búsqueda rápida" })).not.toBeInTheDocument());
      await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Abrir pantalla"));
    });
  },
};
