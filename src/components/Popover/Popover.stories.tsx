import type { Meta, StoryObj } from "@storybook/react-vite";
import { Popover } from "./Popover";

const meta: Meta<typeof Popover> = {
  title: "Componentes/Popover",
  component: Popover,
  parameters: { layout: "centered" },
  decorators: [
    (Story) => (
      <div className="flex min-h-screen items-center justify-center bg-page p-8">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Basico: Story = {
  render: () => (
    <Popover
      title="Detalle del registro"
      content={
        <div className="space-y-1">
          <p>
            <span className="text-neutral-500">Correo:</span> ana@example.com
          </p>
          <p>
            <span className="text-neutral-500">Rol:</span> Administrador
          </p>
          <p>
            <span className="text-neutral-500">Estado:</span> Activo
          </p>
        </div>
      }
    >
      <button
        type="button"
        className="h-11 rounded-lg border border-neutral-700 bg-neutral-900 px-5 text-sm font-semibold text-neutral-100 hover:bg-neutral-800"
      >
        Ver detalles
      </button>
    </Popover>
  ),
};

export const Arriba: Story = {
  render: () => (
    <Popover side="top" title="Ayuda" content="Este popover se abre hacia arriba. Se cierra con Esc o clic fuera.">
      <button
        type="button"
        className="h-11 rounded-lg border border-neutral-700 bg-neutral-900 px-5 text-sm font-semibold text-neutral-100 hover:bg-neutral-800"
      >
        Abrir arriba
      </button>
    </Popover>
  ),
};
