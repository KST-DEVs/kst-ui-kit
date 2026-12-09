import { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { LoadingOverlay } from "./LoadingOverlay";
import { StatusBadge } from "../Badge";
import { ToastProvider, useToast } from "../Toast";

const meta: Meta<typeof LoadingOverlay> = {
  title: "Componentes/LoadingOverlay",
  component: LoadingOverlay,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof LoadingOverlay>;

const STEPS = ["Verificando datos…", "Procesando pago…", "Enviando confirmaciones…"];
const DATA = [
  ["MQ", "Marta Quispe", "Sáb 20:30 · 4 personas"],
  ["LH", "Luis Herrera", "Dom 13:00 · 2 personas"],
  ["AC", "Ana Castillo", "Dom 14:30 · 6 personas"],
];

function Seg<T extends string | boolean>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
      {options.map(([v, l]) => (
        <button key={String(v)} type="button" onClick={() => onChange(v)} className={`h-10 px-4 text-sm ${value === v ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}

function Demo() {
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [withMsg, setWithMsg] = useState(true);
  const [blur, setBlur] = useState(true);
  const btn = useRef<HTMLButtonElement>(null);
  const toast = useToast();

  useEffect(() => {
    if (!busy) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1000);
    const end = setTimeout(() => {
      setBusy(false);
      setDone(true);
      btn.current?.focus();
      toast({ type: "success", title: "3 reservas confirmadas" });
    }, 3300);
    return () => {
      clearInterval(t);
      clearTimeout(end);
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- toast is stable
  }, [busy]);

  return (
    <div className="min-h-screen bg-page p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-wrap gap-3">
          <Seg value={withMsg} options={[[true, "Con mensaje"], [false, "Solo spinner"]]} onChange={setWithMsg} />
          <Seg value={blur} options={[[true, "Desenfocado"], [false, "Solo oscuro"]]} onChange={setBlur} />
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950">
          <LoadingOverlay active={busy} message={withMsg ? STEPS[step] : undefined} steps={STEPS.length} step={step} blur={blur}>
            <div className="flex min-h-[360px] flex-col gap-3 p-6">
              <h2 className="text-lg font-semibold">Reservas pendientes</h2>
              {DATA.map(([i, n, d]) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-neutral-800 px-4 py-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-950/60 text-sm font-semibold text-red-400">{i}</span>
                  <div>
                    <p className="font-semibold">{n}</p>
                    <p className="text-sm text-neutral-400">{d}</p>
                  </div>
                  <span className="ml-auto">{done ? <StatusBadge tone="success">Confirmada</StatusBadge> : <StatusBadge tone="warning">Pendiente</StatusBadge>}</span>
                </div>
              ))}
              <div className="mt-2 flex items-center gap-4">
                <button
                  ref={btn}
                  type="button"
                  onClick={() => {
                    setDone(false);
                    setStep(0);
                    setBusy(true);
                  }}
                  className="h-11 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600"
                >
                  {done ? "Repetir" : "Confirmar reservas"}
                </button>
              </div>
            </div>
          </LoadingOverlay>
        </div>

        <p className="text-sm text-neutral-400">
          Prueba hacer clic detrás de la capa o pulsar Tab mientras carga: no se puede. Eso evita que alguien toque algo a mitad de una operación.
        </p>
      </div>
    </div>
  );
}

export const Demo_: Story = { name: "Demo", render: () => <ToastProvider><Demo /></ToastProvider> };
