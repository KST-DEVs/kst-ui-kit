import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Componentes/Alert",
  component: Alert,
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-8">
        <div className="mx-auto max-w-2xl space-y-4">
          <Story />
        </div>
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Tipos: Story = {
  render: () => (
    <>
      <Alert type="info" title="Información">
        Este es un aviso informativo dentro de la pantalla.
      </Alert>
      <Alert type="success" title="Operación exitosa">
        Los cambios se guardaron correctamente.
      </Alert>
      <Alert type="warning" title="Atención">
        Revisa los datos antes de continuar.
      </Alert>
      <Alert type="error" title="Ocurrió un error">
        No se pudo completar la acción. Intenta nuevamente.
      </Alert>
    </>
  ),
};

export const SinCerrar: Story = {
  args: {
    type: "info",
    title: "Aviso fijo",
    children: "Este banner no muestra el botón de cerrar.",
    dismissible: false,
  },
};
