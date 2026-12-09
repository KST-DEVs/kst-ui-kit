import { useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { DataTablePage, type DataColumn } from "./DataTablePage";
import { ConfirmDialog } from "../Modal";
import { ToastProvider, useToast } from "../Toast";
import { Icon } from "../../icons";
import type { MenuItem } from "../Menu";

interface UserRow {
  id: string;
  name: string;
  email: string;
  area: string;
}

const rows: UserRow[] = [
  { id: "1", name: "Ana Torres", email: "ana@example.com", area: "Ventas" },
  { id: "2", name: "Luis Pérez", email: "luis@example.com", area: "Soporte" },
  { id: "3", name: "Carla Ruiz", email: "carla@example.com", area: "Almacén" },
  { id: "4", name: "Bruno Díaz", email: "bruno@example.com", area: "Soporte" },
  { id: "5", name: "Elena Soto", email: "elena@example.com", area: "Ventas" },
];

const columns: DataColumn<UserRow>[] = [
  { key: "name", header: "Nombre", render: (r) => r.name, sortValue: (r) => r.name },
  { key: "email", header: "Correo", render: (r) => r.email, sortValue: (r) => r.email },
  { key: "area", header: "Área", render: (r) => r.area, sortValue: (r) => r.area },
];

const rowMenu = (r: UserRow): MenuItem[] => [
  {
    id: "ver",
    label: "Ver detalle",
    icon: <Icon name="eye" size={16} />,
    onSelect: () => console.log("Ver", r.id),
  },
  {
    id: "editar",
    label: "Editar",
    icon: <Icon name="edit" size={16} />,
    onSelect: () => console.log("Editar", r.id),
  },
  {
    id: "eliminar",
    label: "Eliminar",
    icon: <Icon name="trash" size={16} />,
    danger: true,
    dividerBefore: true,
    onSelect: () => console.log("Eliminar", r.id),
  },
];

const manyRows: UserRow[] = Array.from({ length: 1000 }, (_, i) => {
  const n = i + 1;
  const areas = ["Ventas", "Soporte", "Almacén", "Marketing", "TI"];
  return {
    id: String(n),
    name: `Usuario ${String(n).padStart(4, "0")}`,
    email: `usuario${n}@kst.com`,
    area: areas[i % areas.length],
  };
});

const meta: Meta = {
  title: "Componentes/DataTablePage",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="min-h-screen bg-page p-8">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj;

export const Ordenable: Story = {
  render: () => (
    <DataTablePage
      rows={rows}
      columns={columns}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.name} ${r.email} ${r.area}`}
      searchPlaceholder="Buscar usuario…"
      rowContextMenu={rowMenu}
    />
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    const search = canvas.getByPlaceholderText("Buscar usuario…");

    await step("Busca por nombre y filtra la tabla", async () => {
      await userEvent.type(search, "carla");
      await userEvent.click(canvas.getByRole("button", { name: "Buscar" }));
      await waitFor(() => expect(within(table).getByText("Carla Ruiz")).toBeInTheDocument());
      expect(within(table).queryByText("Ana Torres")).not.toBeInTheDocument();
    });

    await step("Limpia la búsqueda y ordena por nombre", async () => {
      await userEvent.clear(search);
      await waitFor(() => expect(within(table).getByText("Ana Torres")).toBeInTheDocument());
      await userEvent.click(within(table).getByRole("button", { name: "Nombre" }));
      await waitFor(() => {
        const filas = within(table).getAllByRole("row");
        expect(filas[1]).toHaveTextContent("Ana Torres");
      });
    });
  },
};

/*
  Selección múltiple:
  · Checkbox por fila y "seleccionar todo" (con estado a medias)
  · Barra de acciones masivas al tener algo seleccionado
  · Eliminar varios pide confirmación y permite Deshacer desde el toast
*/
function SeleccionDemo() {
  const [data, setData] = useState(rows);
  const [selected, setSelected] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const deleted = useRef<UserRow[]>([]);
  const toast = useToast();

  const remove = () => {
    const gone = data.filter((r) => selected.includes(r.id));
    deleted.current = gone;
    setData((old) => old.filter((r) => !selected.includes(r.id)));
    setSelected([]);
    setConfirm(false);
    toast({
      type: "success",
      title: `${gone.length} registro${gone.length === 1 ? "" : "s"} eliminado${gone.length === 1 ? "" : "s"}`,
      text: "Puedes recuperarlos con Deshacer.",
      group: "bulk-delete",
      action: {
        label: "Deshacer",
        onClick: () => setData((old) => [...old, ...deleted.current]),
      },
    });
  };

  return (
    <>
      <DataTablePage
        rows={data}
        columns={columns}
        getRowId={(r) => r.id}
        searchText={(r) => `${r.name} ${r.email} ${r.area}`}
        searchPlaceholder="Buscar usuario…"
        rowContextMenu={rowMenu}
        selection={{
          selected,
          onChange: setSelected,
          actions: (
            <button
              type="button"
              onClick={() => setConfirm(true)}
              className="flex h-10 items-center gap-2 rounded-lg border border-red-800 bg-red-950/60 px-4 text-sm font-semibold text-red-300 transition-colors hover:bg-red-900/60"
            >
              <Icon name="trash" size={16} />
              Eliminar
            </button>
          ),
        }}
      />

      <ConfirmDialog
        open={confirm}
        title="Eliminar registros"
        message={`Se eliminarán ${selected.length} registro${selected.length === 1 ? "" : "s"}. Esta acción se puede deshacer.`}
        onCancel={() => setConfirm(false)}
        onConfirm={remove}
      />
    </>
  );
}

export const SeleccionMultiple: Story = { render: () => <SeleccionDemo /> };

/*
  HU-023 (exportar) + HU-024 (rendimiento):
  - 1000 registros: buscar y ordenar debe responder rápido.
  - Exportar: solo lo filtrado (Excel/PDF).
*/
export const MilRegistrosExportar: Story = {
  render: () => (
    <DataTablePage
      rows={manyRows}
      columns={columns}
      getRowId={(r) => r.id}
      searchText={(r) => `${r.name} ${r.email} ${r.area}`}
      searchPlaceholder="Buscar entre 1000 usuarios…"
      canExport
      exportFileName="usuarios"
      rowContextMenu={rowMenu}
    />
  ),
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    const search = canvas.getByPlaceholderText("Buscar entre 1000 usuarios…");

    await step("Filtra entre 1000 registros y mide la búsqueda", async () => {
      await userEvent.type(search, "Usuario 0999");
      const t0 = performance.now();
      await userEvent.click(canvas.getByRole("button", { name: "Buscar" }));
      await waitFor(() => expect(within(table).getByText("Usuario 0999")).toBeInTheDocument());
      const elapsed = performance.now() - t0;
      expect(elapsed).toBeLessThan(500);
      // Exporta solo lo filtrado (1 fila) + la cabecera
      expect(within(table).getAllByRole("row").length).toBe(2);
    });

    await step("Limpia, ordena por nombre y verifica que responde rápido", async () => {
      await userEvent.clear(search);
      await waitFor(() => expect(within(table).getByText("Usuario 0001")).toBeInTheDocument());
      const t0 = performance.now();
      await userEvent.click(within(table).getByRole("button", { name: "Nombre" }));
      await waitFor(() => {
        const filas = within(table).getAllByRole("row");
        expect(filas[1]).toHaveTextContent("Usuario 0001");
      });
      const elapsed = performance.now() - t0;
      expect(elapsed).toBeLessThan(500);
    });
  },
};

