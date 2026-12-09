import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton, SkeletonGroup, SkeletonList, type SkeletonAnimation } from "./Skeleton";

const meta: Meta<typeof Skeleton> = {
  title: "Componentes/Skeleton",
  component: Skeleton,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof Skeleton>;

const DATA = [
  { i: "MQ", n: "Marta Quispe", d: "Sáb 28 nov · 20:30 · 4 personas" },
  { i: "LH", n: "Luis Herrera", d: "Dom 29 nov · 13:00 · 2 personas" },
  { i: "AC", n: "Ana Castillo", d: "Dom 29 nov · 14:30 · 6 personas" },
  { i: "DP", n: "Diego Paredes", d: "Lun 30 nov · 19:00 · 3 personas" },
];

function Demo() {
  const [loading, setLoading] = useState(true);
  const [run, setRun] = useState(0);
  const [anim, setAnim] = useState<SkeletonAnimation>("shimmer");

  useEffect(() => {
    setLoading(true); // oxlint-disable-line react-hooks-js/set-state-in-effect
    const t = setTimeout(() => setLoading(false), 2600);
    return () => clearTimeout(t);
  }, [run]);

  return (
    <div className="min-h-screen bg-page p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => setRun((r) => r + 1)}
            className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            Volver a cargar
          </button>
          <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
            {(["shimmer", "pulse"] as const).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAnim(a)}
                className={`h-10 px-4 text-sm ${anim === a ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}
              >
                {a === "shimmer" ? "Brillo" : "Pulso"}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950">
          {loading ? (
            <SkeletonGroup animation={anim} label="Cargando reservas…">
              <div className="space-y-2 border-b border-neutral-800 px-5 py-5">
                <Skeleton width="40%" height={20} />
                <Skeleton width="55%" height={12} />
              </div>
              <SkeletonList items={4} />
            </SkeletonGroup>
          ) : (
            <div className="animate-[kst-rise_0.3s_ease-out_both]">
              <div className="border-b border-neutral-800 px-5 py-5">
                <p className="text-lg font-semibold">Reservas del fin de semana</p>
                <p className="text-sm text-neutral-400">4 reservas confirmadas</p>
              </div>
              <div className="divide-y divide-neutral-800">
                {DATA.map((r) => (
                  <div key={r.i} className="flex items-center gap-4 px-5 py-4">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-950/60 text-sm font-semibold text-red-400">{r.i}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{r.n}</p>
                      <p className="text-sm text-neutral-400">{r.d}</p>
                    </div>
                    <span className="rounded-full bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-emerald-400">Confirmada</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export const Lista: Story = { render: () => <Demo /> };
