import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, StatusBadge } from "./Badge";

const meta: Meta<typeof Badge> = {
  title: "Componentes/Badge",
  component: Badge,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof Badge>;

const IconBox = ({ children }: { children: ReactNode }) => (
  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
      {children}
    </svg>
  </span>
);

const MSGS = ["Nuevo comentario en tu documento", "Juan compartió un archivo", "Tu reporte está listo", "Recordatorio: reunión a las 10:00", "Se aprobó tu solicitud"];

function Demo() {
  const [count, setCount] = useState(0);
  const [list, setList] = useState<string[]>([]);
  const add = (n: number) => {
    setCount((c) => c + n);
    setList((l) => [...Array.from({ length: Math.min(n, 3) }, (_, i) => MSGS[(l.length + i) % MSGS.length]), ...l].slice(0, 6));
  };
  const btn = "h-10 rounded-lg border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-900";

  return (
    <div className="min-h-screen space-y-6 bg-black p-8 text-neutral-100">
      <section className="max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
        <h2 className="mb-4 font-semibold">Notificaciones</h2>
        <button type="button" aria-label={`Notificaciones, ${count} sin leer`} onClick={() => { setCount(0); setList([]); }}>
          <Badge count={count}>
            <IconBox>
              <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </IconBox>
          </Badge>
        </button>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => add(1)} className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600">Llegó una notificación</button>
          <button type="button" onClick={() => add(10)} className={btn}>+10</button>
          <button type="button" onClick={() => add(100)} className={btn}>+100</button>
          <button type="button" onClick={() => { setCount(0); setList([]); }} className={btn}>Marcar todo como leído</button>
        </div>
        <ul className="mt-4 divide-y divide-neutral-800 border-t border-neutral-800 text-sm">
          {list.length === 0 ? <li className="py-3 text-neutral-500">No hay notificaciones nuevas.</li> : list.map((m, i) => <li key={i} className="py-3 font-semibold">{m}</li>)}
        </ul>
      </section>

      <section className="max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
        <h2 className="mb-5 font-semibold">Otros usos</h2>
        <div className="flex flex-wrap items-center gap-8">
          <Badge count={3} label="3 productos">
            <IconBox><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6" /></IconBox>
          </Badge>
          <Badge dot label="Hay algo nuevo">
            <IconBox><path d="M4 5h16v11H9l-5 4z" /></IconBox>
          </Badge>
          <Badge count={250} label="Más de 99">
            <IconBox><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 7 9-7" /></IconBox>
          </Badge>
          <Badge done label="Completado">
            <IconBox><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 12l3 3 5-6" /></IconBox>
          </Badge>
        </div>
      </section>

      <section className="max-w-xl rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
        <h2 className="mb-5 font-semibold">Estados (en tablas)</h2>
        <div className="flex flex-wrap gap-3">
          <StatusBadge tone="success">Activo</StatusBadge>
          <StatusBadge tone="danger">Nueva</StatusBadge>
          <StatusBadge tone="warning">Pendiente</StatusBadge>
          <StatusBadge tone="info">En proceso</StatusBadge>
          <StatusBadge tone="neutral">Inactivo</StatusBadge>
        </div>
      </section>
    </div>
  );
}

export const Todos: Story = { render: () => <Demo /> };
