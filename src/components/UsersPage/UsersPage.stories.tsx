import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { UsersPage, type UserRow } from "./UsersPage";
import { ToastProvider } from "../Toast";

const meta: Meta<typeof UsersPage> = {
  title: "Pantallas/UsersPage",
  component: UsersPage,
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
type Story = StoryObj<typeof UsersPage>;

const initial: UserRow[] = [
  { id: "1", name: "Ana Torres", email: "ana@example.com", status: "active" },
  { id: "2", name: "Luis Pérez", email: "luis@example.com", status: "active" },
  { id: "3", name: "Carla Ruiz", email: "carla@example.com", status: "blocked" },
];

function Demo() {
  const [users, setUsers] = useState<UserRow[]>(initial);
  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="mb-4 text-2xl font-semibold">Usuarios</h1>
      <UsersPage
        users={users}
        onCreate={(u) => setUsers((old) => [{ ...u, id: String(Date.now()), status: "active" }, ...old])}
        onUpdate={(id, u) =>
          setUsers((old) => old.map((r) => (r.id === id ? { ...r, name: u.name, email: u.email, status: u.status } : r)))
        }
        onDelete={(id) => setUsers((old) => old.filter((r) => r.id !== id))}
        onRestore={(user) => setUsers((old) => [user, ...old])}
      />
    </div>
  );
}

export const GestionUsuarios: Story = {
  render: () => <Demo />,
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const table = canvas.getByRole("table");

    await step("Busca un usuario", async () => {
      await userEvent.type(canvas.getByPlaceholderText("Buscar usuario…"), "carla");
      await userEvent.click(canvas.getByRole("button", { name: "Buscar" }));
      await waitFor(() => expect(within(table).queryByText("Ana Torres")).not.toBeInTheDocument());
      expect(within(table).getByText("Carla Ruiz")).toBeInTheDocument();
      await userEvent.clear(canvas.getByPlaceholderText("Buscar usuario…"));
      await waitFor(() => expect(within(table).getByText("Ana Torres")).toBeInTheDocument());
    });

    await step("Crea un usuario", async () => {
      await userEvent.click(canvas.getByRole("button", { name: /Nuevo usuario/i }));
      await userEvent.type(body.getByLabelText("Nombre"), "Mario Vega");
      await userEvent.type(body.getByLabelText("Correo"), "mario@example.com");
      await userEvent.type(body.getByLabelText("Contraseña"), "clave1234");
      await userEvent.click(body.getByRole("button", { name: "Crear usuario" }));
      await waitFor(() => expect(within(table).getByText("Mario Vega")).toBeInTheDocument());
    });

    await step("Edita y bloquea un usuario", async () => {
      const row = within(table).getByText("Luis Pérez").closest("tr") as HTMLElement;
      await userEvent.click(within(row).getByRole("button", { name: "Editar" }));
      const name = body.getByLabelText("Nombre");
      await userEvent.clear(name);
      await userEvent.type(name, "Luis P.");
      await userEvent.click(body.getByLabelText("Estado"));
      await userEvent.click(body.getByRole("option", { name: "Bloqueado" }));
      await userEvent.click(body.getByRole("button", { name: "Guardar" }));
      await waitFor(() => expect(within(table).getByText("Luis P.")).toBeInTheDocument());
      expect(within(table).getAllByText("Bloqueado").length).toBeGreaterThan(0);
    });

    await step("Elimina y deshace", async () => {
      const row = within(table).getByText("Ana Torres").closest("tr") as HTMLElement;
      await userEvent.click(within(row).getByRole("button", { name: "Eliminar" }));
      await userEvent.click(within(await body.findByRole("alertdialog")).getByRole("button", { name: "Eliminar" }));
      await waitFor(() => expect(within(table).queryByText("Ana Torres")).not.toBeInTheDocument());
      await userEvent.click(body.getByRole("button", { name: "Deshacer" }));
      await waitFor(() => expect(within(table).getByText("Ana Torres")).toBeInTheDocument());
    });
  },
};
