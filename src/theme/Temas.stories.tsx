import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../components/Button";
import { Alert } from "../components/Alert";
import { StatusBadge } from "../components/Badge";
import { TextField, SelectField } from "../components/Form";
import type { Theme } from "./index";

const meta: Meta = {
  title: "Tema/Galería de temas",
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

const temas: { id: Theme; nombre: string }[] = [
  { id: "dark", nombre: "Oscuro" },
  { id: "dim", nombre: "Claro-oscuro" },
  { id: "light", nombre: "Claro" },
];

function Panel({ id, nombre }: { id: Theme; nombre: string }) {
  return (
    <section data-theme={id} className="flex-1 rounded-xl border border-neutral-800 bg-page p-5 text-neutral-100">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Tema</p>
      <h2 className="mt-1 text-lg font-semibold text-neutral-100">{nombre}</h2>
      <p className="mt-1 text-sm text-neutral-400">Texto secundario legible en este tema.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button>Primario</Button>
        <Button variant="secondary">Secundario</Button>
        <Button variant="ghost">Fantasma</Button>
        <Button variant="danger">Peligro</Button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge tone="success">Activo</StatusBadge>
        <StatusBadge tone="warning">Pendiente</StatusBadge>
        <StatusBadge tone="danger">Bloqueado</StatusBadge>
        <StatusBadge tone="info">Nuevo</StatusBadge>
        <StatusBadge tone="neutral" dot={false}>Leída</StatusBadge>
      </div>

      <div className="mt-4 space-y-3">
        <Alert type="info" title="Información">Mensaje informativo de ejemplo.</Alert>
        <Alert type="success" title="Listo">Operación completada.</Alert>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <TextField label="Nombre" placeholder="Escribe aquí" />
        <SelectField label="Estado" options={[["", "Todos"], ["a", "Activo"]]} value="" onChange={() => {}} />
      </div>
    </section>
  );
}

export const Galeria: Story = {
  render: () => (
    <div className="min-h-screen bg-neutral-950 p-4">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-4 xl:flex-row">
        {temas.map((t) => (
          <Panel key={t.id} {...t} />
        ))}
      </div>
    </div>
  ),
};
