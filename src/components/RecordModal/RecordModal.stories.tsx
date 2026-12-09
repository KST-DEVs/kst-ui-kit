import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RecordModal, type RecordField, type RecordMode } from "./RecordModal";
import { ActionButton, DataTablePage, type DataColumn } from "../DataTablePage";
import { ToastProvider } from "../Toast";
import { Icon } from "../../icons";

const meta: Meta<typeof RecordModal> = {
  title: "Componentes/RecordModal",
  component: RecordModal,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="min-h-screen bg-page p-8 text-neutral-100">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof RecordModal>;

type UserRow = { id: string; [key: string]: string };

const initialRows: UserRow[] = [
  { id: "1", name: "Ana Torres", email: "ana@example.com", area: "ventas", notes: "Encargada de compras." },
  { id: "2", name: "Luis Pérez", email: "luis@example.com", area: "soporte", notes: "" },
  { id: "3", name: "Carla Ruiz", email: "carla@example.com", area: "almacen", notes: "Turno mañana." },
];

const areas: [string, string][] = [
  ["ventas", "Ventas"],
  ["soporte", "Soporte"],
  ["almacen", "Almacén"],
];

const fields: RecordField[] = [
  { name: "name", label: "Nombre", required: true, placeholder: "Ej. Ana Torres" },
  { name: "email", label: "Correo", type: "email", required: true, placeholder: "nombre@empresa.com" },
  {
    name: "area",
    label: "Área",
    type: "select",
    required: true,
    options: areas,
  },
  {
    name: "notes",
    label: "Notas",
    type: "textarea",
    fullWidth: true,
    placeholder: "Información adicional (opcional)",
    hint: "Máximo 200 caracteres.",
    validate: (value) => (value.length > 200 ? "Máximo 200 caracteres." : undefined),
  },
];

const areaName = (id: string) => areas.find(([v]) => v === id)?.[1] ?? id;

/*
  Tabla + formulario en emergente.
  · "+ Nuevo" abre el modal en modo Crear
  · 👁 Ver muestra los datos en solo lectura
  · ✏ Editar precarga el formulario
  · Al guardar se cierra y sale un toast abajo a la derecha
*/
function Demo() {
  const [rows, setRows] = useState<UserRow[]>(initialRows);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<RecordMode>("create");
  const [current, setCurrent] = useState<UserRow | null>(null);

  const show = (nextMode: RecordMode, row?: UserRow) => {
    setMode(nextMode);
    setCurrent(row ?? null);
    setOpen(true);
  };

  const save = (values: Record<string, string>, nextMode: "create" | "edit") => {
    if (nextMode === "create") {
      setRows((old) => [...old, { ...values, id: String(Date.now()) }]);
    } else if (current) {
      setRows((old) => old.map((r) => (r.id === current.id ? { ...r, ...values } : r)));
    }
  };

  const columns: DataColumn<UserRow>[] = [
    { key: "name", header: "Nombre", render: (r) => r.name, sortValue: (r) => r.name },
    { key: "email", header: "Correo", render: (r) => r.email, sortValue: (r) => r.email },
    {
      key: "area",
      header: "Área",
      render: (r) => (
        <span className="rounded-full border border-neutral-700 px-2.5 py-1 text-xs text-neutral-300">
          {areaName(r.area)}
        </span>
      ),
      sortValue: (r) => areaName(r.area),
    },
    {
      key: "acciones",
      header: "Acciones",
      align: "center",
      render: (r) => (
        <div className="flex justify-center gap-2">
          <ActionButton label="Ver" onClick={() => show("view", r)}>
            <Icon name="eye" size={18} />
          </ActionButton>
          <ActionButton label="Editar" onClick={() => show("edit", r)}>
            <Icon name="edit" size={18} />
          </ActionButton>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <DataTablePage
        rows={rows}
        columns={columns}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.name} ${r.email} ${areaName(r.area)}`}
        searchPlaceholder="Buscar usuario…"
        toolbarActions={
          <button
            type="button"
            onClick={() => show("create")}
            className="flex h-11 items-center gap-2 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600"
          >
            <Icon name="plus" size={17} />
            Nuevo
          </button>
        }
      />

      <RecordModal
        open={open}
        mode={mode}
        fields={fields}
        initialValues={current ?? undefined}
        title={mode === "create" ? "Nuevo usuario" : mode === "edit" ? "Editar usuario" : "Detalle del usuario"}
        onClose={() => setOpen(false)}
        onSave={save}
      />
    </div>
  );
}

export const TablaConCrud: Story = { render: () => <Demo /> };

/** Solo el modal, en modo Ver. */
export const SoloVer: Story = {
  render: () => (
    <RecordModal
      open
      mode="view"
      fields={fields}
      initialValues={initialRows[0]}
      onClose={() => undefined}
    />
  ),
};
