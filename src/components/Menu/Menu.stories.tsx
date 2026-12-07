import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, screen, userEvent, waitFor, within } from "storybook/test";
import { ContextMenu, DropdownMenu, type MenuItem } from "./Menu";
import { Icon } from "../../icons";

const meta: Meta<typeof DropdownMenu> = {
  title: "Componentes/Menu",
  component: DropdownMenu,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="min-h-screen bg-page p-8 text-neutral-100">
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof DropdownMenu>;

function itemsFor(setLast: (label: string) => void): MenuItem[] {
  return [
    { id: "ver", label: "Ver detalle", icon: <Icon name="eye" size={18} />, hint: "Enter", onSelect: () => setLast("Ver detalle") },
    { id: "editar", label: "Editar", icon: <Icon name="edit" size={18} />, onSelect: () => setLast("Editar") },
    { id: "duplicar", label: "Duplicar", icon: <Icon name="copy" size={18} />, onSelect: () => setLast("Duplicar") },
    { id: "exportar", label: "Exportar", icon: <Icon name="download" size={18} />, dividerBefore: true, disabled: true, hint: "Sin permiso" },
    {
      id: "eliminar",
      label: "Eliminar",
      icon: <Icon name="trash" size={18} />,
      danger: true,
      dividerBefore: true,
      onSelect: () => setLast("Eliminar"),
    },
  ];
}

function BotonAccionesDemo() {
  const [last, setLast] = useState("Ninguna acción elegida");
  return (
    <div className="space-y-4">
      <p className="text-sm text-neutral-400">Menú de acciones en el botón ⋯</p>
      <DropdownMenu items={itemsFor(setLast)} label="Acciones del registro" />
      <p className="text-sm text-neutral-500">
        Última acción: <span className="text-neutral-200">{last}</span>
      </p>
    </div>
  );
}

function TriggerPersonalizadoDemo() {
  const [last, setLast] = useState("Ninguna acción elegida");
  return (
    <div className="flex justify-end">
      <DropdownMenu
        items={itemsFor(setLast)}
        align="end"
        width={260}
        label="Acciones de la carpeta"
        trigger={
          <>
            Acciones
            <Icon name="chevron-down" size={16} className="kst-chev text-neutral-400 transition-transform" />
          </>
        }
        triggerClassName="flex h-11 items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800"
      />
      <span className="sr-only">{last}</span>
    </div>
  );
}

const filas = [
  { id: "1", nombre: "Ana Torres", correo: "ana@ejemplo.com" },
  { id: "2", nombre: "Luis Pérez", correo: "luis@ejemplo.com" },
  { id: "3", nombre: "Carla Ruiz", correo: "carla@ejemplo.com" },
];

function ClicDerechoDemo() {
  const [last, setLast] = useState("Ninguna acción elegida");
  const rowItems = (nombre: string): MenuItem[] => [
    { id: "ver", label: "Ver detalle", icon: <Icon name="eye" size={18} />, onSelect: () => setLast(`Ver ${nombre}`) },
    { id: "editar", label: "Editar", icon: <Icon name="edit" size={18} />, onSelect: () => setLast(`Editar ${nombre}`) },
    { id: "copiar", label: "Copiar correo", icon: <Icon name="copy" size={18} />, onSelect: () => setLast(`Copiar correo de ${nombre}`) },
    {
      id: "eliminar",
      label: "Eliminar",
      icon: <Icon name="trash" size={18} />,
      danger: true,
      dividerBefore: true,
      onSelect: () => setLast(`Eliminar ${nombre}`),
    },
  ];

  return (
    <div className="max-w-xl space-y-4">
      <p className="text-sm text-neutral-400">
        Haz <b className="text-neutral-200">clic derecho</b> sobre una fila (o enfócala con Tab y pulsa Shift+F10).
      </p>
      <div className="overflow-hidden rounded-xl border border-neutral-800">
        {filas.map((f, i) => (
          <ContextMenu key={f.id} items={rowItems(f.nombre)} label={`Acciones de ${f.nombre}`}>
            <div
              tabIndex={0}
              className={`flex items-center gap-3 bg-neutral-950 px-5 py-4 outline-none transition-colors hover:bg-neutral-900/70 focus:bg-neutral-900 ${
                i > 0 ? "border-t border-neutral-800" : ""
              }`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-950/60 text-xs font-bold text-red-400">
                {f.nombre.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-neutral-100">{f.nombre}</span>
                <span className="block text-xs text-neutral-500">{f.correo}</span>
              </span>
              <span className="text-xs text-neutral-500">clic derecho</span>
            </div>
          </ContextMenu>
        ))}
      </div>
      <p className="text-sm text-neutral-500">
        Última acción: <span className="text-neutral-200">{last}</span>
      </p>
    </div>
  );
}

/*
  Botón de acciones ⋯ (el más común en tablas)
  ────────────────────────────────────────────
  Abre con clic, Enter, Espacio, ↓ (primer ítem) o ↑ (último ítem).
  Navega con ↑ ↓, Home/End, letras; elige con Enter; cierra con Esc.
*/
export const BotonAcciones: Story = {
  render: () => <BotonAccionesDemo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("Abre el menú con ArrowDown", async () => {
      canvas.getByRole("button", { name: "Acciones del registro" }).focus();
      await userEvent.keyboard("{ArrowDown}");
      await expect(await screen.findByRole("menu", { name: "Acciones del registro" })).toBeInTheDocument();
    });

    await step("Navega con las flechas y elige «Editar»", async () => {
      await userEvent.keyboard("{ArrowDown}{Enter}");
      await waitFor(() =>
        expect(screen.queryByRole("menu", { name: "Acciones del registro" })).not.toBeInTheDocument(),
      );
      await waitFor(() => expect(canvas.getByText("Editar")).toBeInTheDocument());
    });
  },
};

/** Botón propio con el menú alineado a la derecha */
export const TriggerPersonalizado: Story = {
  render: () => <TriggerPersonalizadoDemo />,
};

/*
  Menú contextual con clic derecho en cada fila.
  También se abre con Shift+F10 o la tecla Menú del teclado.
*/
export const ClicDerecho: Story = {
  render: () => <ClicDerechoDemo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);

    await step("El clic derecho abre el menú de la fila", async () => {
      fireEvent.contextMenu(canvas.getByText("Ana Torres"), { clientX: 120, clientY: 120 });
      const menu = await screen.findByRole("menu", { name: "Acciones de Ana Torres" });
      await expect(within(menu).getByRole("menuitem", { name: /Copiar correo/ })).toBeInTheDocument();
    });

    await step("Elige «Copiar correo» y se cierra", async () => {
      await userEvent.click(screen.getByRole("menuitem", { name: /Copiar correo/ }));
      await waitFor(() =>
        expect(screen.queryByRole("menu", { name: "Acciones de Ana Torres" })).not.toBeInTheDocument(),
      );
      await waitFor(() => expect(canvas.getByText("Copiar correo de Ana Torres")).toBeInTheDocument());
    });
  },
};

export const ReducirMovimiento: Story = {
  name: "Reducir movimiento",
  render: () => <BotonAccionesDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "Activa `prefers-reduced-motion: reduce` (sistema o DevTools > Rendering). El menú se abre/cierra sin animación.",
      },
    },
  },
};
