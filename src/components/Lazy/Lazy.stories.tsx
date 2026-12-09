import { useEffect, useRef, useState, type RefObject } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useInView } from "../../hooks";
import { ProgressBar } from "../ProgressBar";

const meta: Meta = {
  title: "Componentes/LazyLoading",
  parameters: { layout: "fullscreen" },
};

export default meta;

const N = 16;

/** Dibujo de ejemplo (paisaje) para no depender de fotos */
const Art = ({ i }: { i: number }) => {
  const a = (i * 47) % 360;
  const b = (a + 50) % 360;
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full animate-[kst-fade_0.35s_ease-out]" aria-hidden="true">
      <defs>
        <linearGradient id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={`hsl(${a},55%,35%)`} />
          <stop offset="1" stopColor={`hsl(${b},60%,15%)`} />
        </linearGradient>
      </defs>
      <rect width="160" height="90" fill={`url(#g${i})`} />
      <circle cx={28 + (i % 5) * 20} cy="26" r="11" fill={`hsl(${(a + 160) % 360},80%,70%)`} />
      <path d="M0 90 L0 64 Q35 38 70 62 T160 54 L160 90Z" fill={`hsl(${a},40%,20%)`} />
      <path d="M0 90 L0 76 Q50 58 100 76 T160 70 L160 90Z" fill={`hsl(${a},45%,10%)`} />
    </svg>
  );
};

function Card({ i, lazy, root, onLoaded }: { i: number; lazy: boolean; root: RefObject<HTMLDivElement | null>; onLoaded: () => void }) {
  const { ref, inView } = useInView<HTMLDivElement>({ root, disabled: !lazy });
  const [st, setSt] = useState<"wait" | "loading" | "done">("wait");

  useEffect(() => {
    if (!inView || st !== "wait") return;
    setSt("loading"); // oxlint-disable-line react-hooks-js/set-state-in-effect
    const t = setTimeout(() => {
      setSt("done");
      onLoaded();
    }, 600 + Math.random() * 600);
    return () => clearTimeout(t);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  const tag = {
    wait: ["En espera", "bg-neutral-800 text-neutral-400"],
    loading: ["Cargando", "bg-red-950/60 text-red-400"],
    done: ["Cargada", "bg-emerald-950/60 text-emerald-400"],
  }[st];

  return (
    <div ref={ref} className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <div className={`relative grid aspect-video place-items-center text-sm text-neutral-500 ${st === "loading" ? "kst-sk-shimmer" : "bg-neutral-900"}`}>
        {st === "loading" && <span className="kst-sk absolute inset-0 !rounded-none" />}
        {st === "wait" && <span>Aún no cargada</span>}
        {st === "loading" && <span className="relative h-6 w-6 animate-spin rounded-full border-[3px] border-red-900 border-t-red-500" aria-hidden="true" />}
        {st === "done" && <Art i={i} />}
      </div>
      <div className="flex items-center justify-between px-3 py-2 text-sm">
        <span>Foto #{i + 1}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tag[1]}`}>{tag[0]}</span>
      </div>
    </div>
  );
}

function Demo() {
  const [lazy, setLazy] = useState(true);
  const [run, setRun] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const root = useRef<HTMLDivElement>(null);

  const reset = (next?: boolean) => {
    if (next !== undefined) setLazy(next);
    setLoaded(0);
    setRun((r) => r + 1);
    if (root.current) root.current.scrollTop = 0;
  };

  return (
    <div className="min-h-screen bg-page p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
            {[
              [true, "Lazy (al acercarte)"],
              [false, "Todo de una vez"],
            ].map(([v, l]) => (
              <button
                key={String(v)}
                type="button"
                onClick={() => reset(v as boolean)}
                className={`h-10 px-4 text-sm ${lazy === v ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}
              >
                {l}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => reset()} className="h-10 rounded-lg border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-900">
            Reiniciar
          </button>
        </div>

        <ProgressBar value={(loaded / N) * 100} size="sm" label={`Cargadas ${loaded} de ${N}`} status={loaded === N ? "done" : "active"} />

        <div ref={root} tabIndex={0} className="kst-scroll h-[430px] overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-950 p-4">
          <div key={`${lazy}-${run}`} className="grid grid-cols-2 gap-4">
            {Array.from({ length: N }, (_, i) => (
              <Card key={i} i={i} lazy={lazy} root={root} onLoaded={() => setLoaded((c) => c + 1)} />
            ))}
          </div>
        </div>

        <p className="text-sm text-neutral-400">
          Con <b className="text-white">Lazy</b> solo se cargan las fotos en pantalla (más 120 px por delante). Con{" "}
          <b className="text-white">Todo de una vez</b> se piden las 16 aunque nunca las veas: más datos, más espera y más batería.
        </p>
      </div>
    </div>
  );
}

export const Galeria: StoryObj = { render: () => <Demo /> };
