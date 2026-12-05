import { useEffect, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProgressBar } from "./ProgressBar";
import { ToastProvider, useToast } from "../Toast";

const meta: Meta<typeof ProgressBar> = {
  title: "Componentes/ProgressBar",
  component: ProgressBar,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

const TOTAL = 24; // MB

const Card = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
    <h2 className="font-semibold">{title}</h2>
    <p className="mt-1 text-sm text-neutral-400">{text}</p>
    <div className="mt-5">{children}</div>
  </section>
);
const btn = "h-10 rounded-lg border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-900 disabled:opacity-40";

function Upload() {
  const [loaded, setLoaded] = useState(0);
  const [state, setState] = useState<"idle" | "uploading" | "done" | "canceled">("idle");
  const toast = useToast();

  // REGLA 8: los resultados se avisan con toast abajo a la derecha
  useEffect(() => {
    if (state === "done") toast({ type: "success", title: "Subida completa", text: "reservas-noviembre.xlsx" });
    if (state === "canceled") toast({ type: "error", title: "Subida cancelada" });
  }, [state, toast]);

  useEffect(() => {
    if (state !== "uploading") return;
    const t = setInterval(() => {
      setLoaded((l) => {
        const next = Math.min(TOTAL, l + 0.3 + Math.random() * 1.1);
        if (next >= TOTAL) setState("done");
        return next;
      });
    }, 150);
    return () => clearInterval(t);
  }, [state]);

  const pct = (loaded / TOTAL) * 100;
  return (
    <Card title="Subida de archivo" text="Se sabe el tamaño total, así que la barra muestra cuánto falta de verdad.">
      <div className="mb-5 flex gap-2">
        <button
          type="button"
          disabled={state === "uploading"}
          onClick={() => {
            setLoaded(0);
            setState("uploading");
          }}
          className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40"
        >
          {state === "idle" ? "Subir archivo" : "Subir de nuevo"}
        </button>
        <button type="button" disabled={state !== "uploading"} onClick={() => setState("canceled")} className={btn}>
          Cancelar
        </button>
      </div>
      <ProgressBar
        value={pct}
        status={state === "done" ? "done" : state === "canceled" ? "canceled" : "active"}
        label="reservas-noviembre.xlsx"
        meta={`${Math.round(pct)}% · ${loaded.toFixed(1)} de ${TOTAL} MB`}
        message={state === "uploading" ? "Subiendo…" : state === "idle" ? "Listo para subir." : undefined}
      />
    </Card>
  );
}

function Countdown() {
  const [run, setRun] = useState(0);
  return (
    <Card title="Cuenta regresiva" text="No mide una carga: se vacía para indicar cuánto tiempo queda antes de que algo desaparezca (como el toast).">
      <button type="button" onClick={() => setRun((r) => r + 1)} className={`${btn} mb-5`}>
        Reiniciar
      </button>
      <ProgressBar key={run} mode="countdown" duration={4000} />
    </Card>
  );
}

export const Todos: Story = {
  render: () => (
    <ToastProvider>
    <div className="min-h-screen bg-black p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-5">
        <Upload />
        <Card title="Indeterminada" text="Cuando no se sabe cuánto falta, la barra solo se desliza. Es el primo del spinner.">
          <ProgressBar mode="indeterminate" />
        </Card>
        <Countdown />
      </div>
    </div>
    </ToastProvider>
  ),
};
