import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToastProvider, useToast } from "./Toast";

const meta: Meta = {
  title: "Componentes/Snackbar",
  parameters: { layout: "fullscreen" },
};

export default meta;

const INITIAL = [
  { id: 1, i: "MQ", n: "Marta Quispe", d: "Sáb 28 nov · 20:30 · 4 personas" },
  { id: 2, i: "LH", n: "Luis Herrera", d: "Dom 29 nov · 13:00 · 2 personas" },
  { id: 3, i: "AC", n: "Ana Castillo", d: "Dom 29 nov · 14:30 · 6 personas" },
  { id: 4, i: "DP", n: "Diego Paredes", d: "Lun 30 nov · 19:00 · 3 personas" },
];

function Demo() {
  const [items, setItems] = useState(INITIAL);
  const toast = useToast();

  const remove = (item: (typeof INITIAL)[number]) => {
    setItems((l) => l.filter((x) => x.id !== item.id));
    toast({
      type: "success",
      title: `Reserva de ${item.n} eliminada`,
      group: "eliminar", // el aviso nuevo reemplaza al anterior
      action: { label: "Deshacer", onClick: () => setItems((l) => [...l, item].sort((a, b) => a.id - b.id)) },
    });
  };

  return (
    <div className="min-h-screen bg-black p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
          <h2 className="mb-4 text-lg font-semibold">Reservas</h2>
          {items.length === 0 ? (
            <div className="flex items-center gap-3 text-neutral-400">
              No quedan reservas.
              <button type="button" onClick={() => setItems(INITIAL)} className="h-9 rounded-lg border border-neutral-700 px-3 text-sm text-neutral-200">
                Restaurar demo
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((r) => (
                <div key={r.id} className="flex items-center gap-3 rounded-xl border border-neutral-800 px-4 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-950/60 text-sm font-semibold text-red-400">{r.i}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{r.n}</p>
                    <p className="text-sm text-neutral-400">{r.d}</p>
                  </div>
                  <button type="button" onClick={() => remove(r)} className="h-9 rounded-lg border border-red-900 px-3 text-sm font-semibold text-red-400 hover:bg-red-950/50">
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <p className="text-sm text-neutral-400">
          Como un toast, pero con un botón de acción. Dura 5 s y se pausa si pasas el mouse encima. Si borras otra, el aviso nuevo reemplaza al anterior.
        </p>
      </div>
    </div>
  );
}

export const Deshacer: StoryObj = { render: () => <ToastProvider><Demo /></ToastProvider> };
