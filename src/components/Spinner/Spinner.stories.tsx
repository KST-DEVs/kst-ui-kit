import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Spinner } from "./Spinner";
import { Button } from "../Button";
import { ToastProvider, useToast } from "../Toast";

const meta: Meta<typeof Spinner> = {
  title: "Componentes/Spinner",
  component: Spinner,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof Spinner>;

function GuardarDemo() {
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  return (
    <Button
      loading={saving}
      loadingText="Guardando…"
      onClick={() => {
        setSaving(true);
        setTimeout(() => {
          setSaving(false);
          // REGLA 8: la confirmación va como toast abajo a la derecha
          toast({ type: "success", title: "Cambios guardados" });
        }, 2200);
      }}
    >
      Guardar
    </Button>
  );
}

export const Todos: Story = {
  render: () => (
    <ToastProvider>
      <div className="min-h-screen bg-page p-8 text-neutral-100">
        <div className="mx-auto max-w-2xl space-y-5">
          <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
            <h2 className="font-semibold">En un botón</h2>
            <p className="mt-1 text-sm text-neutral-400">
              El botón se desactiva (evita doble clic), muestra el spinner y al terminar confirma con un toast abajo a la derecha.
            </p>
            <div className="mt-5">
              <GuardarDemo />
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
            <h2 className="font-semibold">Tamaños y estilos</h2>
            <div className="mt-6 flex flex-wrap items-end gap-10">
              {[
                { el: <Spinner size={16} />, l: "Pequeño" },
                { el: <Spinner size={28} />, l: "Mediano" },
                { el: <Spinner size={48} />, l: "Grande" },
                { el: <Spinner variant="dots" size={20} />, l: "Puntos" },
                { el: <Spinner variant="pulse" size={28} />, l: "Pulso" },
              ].map(({ el, l }) => (
                <div key={l} className="flex flex-col items-center gap-3">
                  {el}
                  <small className="text-neutral-400">{l}</small>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
            <h2 className="font-semibold">Cuándo usarlo</h2>
            <p className="mt-1 text-sm text-neutral-400">
              Para esperas cortas y de duración incierta (guardar, enviar, buscar). Si se sabe el avance, mejor ProgressBar; si carga una pantalla entera, Skeleton.
            </p>
          </section>
        </div>
      </div>
    </ToastProvider>
  ),
};
