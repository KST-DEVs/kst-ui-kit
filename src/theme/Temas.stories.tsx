import type { Meta, StoryObj } from "@storybook/react-vite";
import { THEME_LABELS } from "./index";

/*
  Temas (HU-001)
  ──────────────
  Los componentes usan la escala neutral de Tailwind y el fondo bg-page.
  Cada tema solo cambia esas variables CSS (src/styles/index.css).
  Cambia de tema con el selector "Tema" de la barra de Storybook.
*/

const escala = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"] as const;

function Paleta({ tema }: { tema: string }) {
  return (
    <div className="min-h-screen bg-page p-6 text-neutral-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">Tema {tema}</h1>
          <p className="text-sm text-neutral-400">Escala neutral y fondo de página que usan todos los componentes.</p>
        </header>
        <section className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
          <ul className="grid grid-cols-4 gap-4 sm:grid-cols-6">
            {escala.map((n) => (
              <li key={n} className="space-y-2">
                <div className="h-12 rounded-lg border border-neutral-700" style={{ background: `var(--color-neutral-${n})` }} />
                <p className="text-xs text-neutral-300">neutral-{n}</p>
              </li>
            ))}
            <li className="space-y-2">
              <div className="h-12 rounded-lg border border-neutral-700 bg-page" />
              <p className="text-xs text-neutral-300">page</p>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}

const meta = {
  title: "Temas/Paleta",
  component: Paleta,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Paleta>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Oscuro: Story = { globals: { theme: "dark" }, args: { tema: THEME_LABELS.dark } };
export const ClaroOscuro: Story = { globals: { theme: "dim" }, args: { tema: THEME_LABELS.dim } };
export const Claro: Story = { globals: { theme: "light" }, args: { tema: THEME_LABELS.light } };
