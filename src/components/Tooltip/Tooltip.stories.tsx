import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tooltip, type TooltipSide } from "./Tooltip";

const meta: Meta<typeof Tooltip> = {
  title: "Componentes/Tooltip",
  component: Tooltip,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

const ico = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
    {d}
  </svg>
);
const IB = ({ label, children }: { label: string; children: ReactNode }) => (
  <button type="button" aria-label={label} className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-700 bg-neutral-900 text-neutral-200 hover:bg-neutral-800">
    {children}
  </button>
);
const Card = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <section className="rounded-2xl border border-neutral-800 bg-neutral-950 p-6">
    <h2 className="font-semibold">{title}</h2>
    {text && <p className="mt-1 text-sm text-neutral-400">{text}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

function Demo() {
  const sides: [TooltipSide, string][] = [["top", "arriba"], ["right", "a la derecha"], ["bottom", "abajo"], ["left", "a la izquierda"]];
  return (
    <div className="min-h-screen bg-black p-8 text-neutral-100">
      <div className="mx-auto max-w-2xl space-y-5">
        <Card title="Íconos sin texto" text="El tooltip dice qué hace y, si existe, su atajo. Pasa el mouse o usa Tab.">
          <div className="flex gap-3">
            <Tooltip text="Editar registro" kbd="E"><IB label="Editar registro">{ico(<><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>)}</IB></Tooltip>
            <Tooltip text="Copiar" kbd="Ctrl C"><IB label="Copiar">{ico(<><path d="M9 9h10v11H9z" /><path d="M5 15V4h10" /></>)}</IB></Tooltip>
            <Tooltip text="Compartir enlace"><IB label="Compartir enlace">{ico(<><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 13v7h14v-7" /></>)}</IB></Tooltip>
            <Tooltip text="Eliminar" kbd="Supr"><IB label="Eliminar">{ico(<><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l1 13h9l1-13" /></>)}</IB></Tooltip>
          </div>
        </Card>

        <Card title="Posiciones">
          <div className="flex justify-center gap-4 py-6">
            {sides.map(([s, t]) => (
              <Tooltip key={s} side={s} text={`Aparece ${t}`}>
                <button type="button" className="h-10 rounded-lg border border-neutral-700 px-4 text-sm text-neutral-200">{s}</button>
              </Tooltip>
            ))}
          </div>
        </Card>

        <Card title="Texto cortado" text="Cuando el texto no cabe y se corta con “…”, el tooltip muestra el contenido completo.">
          <Tooltip block side="bottom" text="Mesa para 6 junto a la ventana, cumpleaños de Ana: traer pastel a las 14:30">
            <span tabIndex={0} className="block max-w-64 truncate rounded-lg border border-neutral-700 px-4 py-2.5 text-sm">
              Mesa para 6 junto a la ventana, cumpleaños de Ana: traer pastel a las 14:30
            </span>
          </Tooltip>
        </Card>

        <Card title="Botón deshabilitado" text="Un botón desactivado no genera eventos: el tooltip va en un contenedor y explica por qué no se puede pulsar.">
          <Tooltip text="Completa el nombre del cliente para continuar">
            <span tabIndex={0} className="inline-flex">
              <button type="button" disabled className="pointer-events-none h-11 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white opacity-50">
                Guardar registro
              </button>
            </span>
          </Tooltip>
        </Card>
      </div>
    </div>
  );
}

export const Todos: Story = { render: () => <Demo /> };
