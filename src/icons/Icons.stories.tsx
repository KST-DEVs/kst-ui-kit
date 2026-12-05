import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, iconGroups, iconKeywords, type IconName } from "./icons";
import { ToastProvider, useToast } from "../components/Toast";
import { SocialIcon, socialNames } from "../components/SocialIcon";

const meta: Meta = {
  title: "Recursos/Iconos",
  parameters: { layout: "fullscreen" },
};

export default meta;

function Gallery() {
  const [q, setQ] = useState("");
  const [size, setSize] = useState(24);
  const toast = useToast();

  const copy = (name: IconName) => {
    const code = `<Icon name="${name}" />`;
    navigator.clipboard?.writeText(code).catch(() => {});
    toast({ type: "success", title: "Copiado", text: code, group: "icono" });
  };

  const total = Object.values(iconGroups).flat().length;

  return (
    <div className="min-h-screen bg-black p-8 text-neutral-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Iconos ({total})</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Haz clic en un ícono para copiar su código. Uso: <code className="rounded bg-neutral-900 px-1.5 py-0.5 text-red-400">{'<Icon name="trash" />'}</code>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 focus-within:border-neutral-500">
            <Icon name="search" size={16} className="text-neutral-500" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar ícono… (ej. imprimir, comprobante, eliminar)"
              className="w-full bg-transparent text-sm placeholder:text-neutral-500 focus:outline-none"
            />
          </label>
          <div className="inline-flex overflow-hidden rounded-lg border border-neutral-800">
            {[16, 20, 24, 32].map((s) => (
              <button key={s} type="button" onClick={() => setSize(s)} className={`h-11 px-4 text-sm ${size === s ? "bg-neutral-100 text-black" : "bg-neutral-900 text-neutral-400"}`}>
                {s}px
              </button>
            ))}
          </div>
        </div>

        {/* REDES SOCIALES (logos oficiales vía simple-icons) */}
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-red-500">Redes sociales</h2>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
            {socialNames.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  const code = `<SocialIcon name="${n}" />`;
                  navigator.clipboard?.writeText(code).catch(() => {});
                  toast({ type: "success", title: "Copiado", text: code, group: "icono" });
                }}
                className="flex flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 px-2 py-5 text-neutral-200 transition-colors hover:border-red-900"
              >
                <span className="flex gap-3">
                  <SocialIcon name={n} size={size} />
                  <SocialIcon name={n} size={size} mono />
                </span>
                <span className="text-[11px] text-neutral-500">{n}</span>
              </button>
            ))}
          </div>
        </section>

        {Object.entries(iconGroups).map(([group, names]) => {
          // Busca por nombre en inglés o por palabra en español (ej. "imprimir", "comprobante")
          const t = q.trim().toLowerCase();
          const list = names.filter((n) => n.includes(t) || (iconKeywords[n] ?? "").includes(t));
          if (!list.length) return null;
          return (
            <section key={group}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-red-500">{group}</h2>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8">
                {list.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => copy(n)}
                    className="flex flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 px-2 py-5 text-neutral-200 transition-colors hover:border-red-900 hover:text-red-400"
                  >
                    <Icon name={n} size={size} />
                    <span className="w-full truncate text-center text-[11px] text-neutral-500">{n}</span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

export const Todos: StoryObj = { render: () => <ToastProvider><Gallery /></ToastProvider> };
