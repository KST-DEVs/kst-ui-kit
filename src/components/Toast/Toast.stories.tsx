import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToastProvider, useToast, type ToastType } from "./Toast";

const meta: Meta = {
  title: "Componentes/Toast",
  parameters: { layout: "fullscreen" },
};

export default meta;

const ejemplos: { type: ToastType; title: string; text: string }[] = [
  { type: "success", title: "Guardado", text: "Los cambios se guardaron correctamente." },
  { type: "error", title: "No se pudo guardar", text: "Revisa tu conexión e inténtalo otra vez." },
  { type: "warning", title: "Stock bajo", text: "Quedan menos de 5 unidades." },
  { type: "info", title: "Nueva versión", text: "Recarga la página para ver las mejoras." },
];

function Botones() {
  const toast = useToast();
  return (
    <div className="flex min-h-screen flex-wrap content-start gap-3 bg-page p-8">
      {ejemplos.map((e) => (
        <button
          key={e.type}
          type="button"
          onClick={() => toast(e)}
          className="h-11 rounded-lg border border-neutral-700 bg-neutral-900 px-5 text-sm font-semibold text-neutral-100 hover:bg-neutral-800"
        >
          {e.type}
        </button>
      ))}
    </div>
  );
}

export const Tipos: StoryObj = { render: () => <ToastProvider><Botones /></ToastProvider> };

export const ReducirMovimiento: StoryObj = {
  name: "Reducir movimiento",
  render: () => <ToastProvider><Botones /></ToastProvider>,
  parameters: {
    docs: {
      description: {
        story:
          "Activa `prefers-reduced-motion: reduce` (sistema o DevTools > Rendering). El toast aparece/desaparece sin animación y la barra no se anima.",
      },
    },
  },
};
