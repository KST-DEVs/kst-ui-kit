import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { CreateUserModal } from "./CreateUserModal";
import { ToastProvider, useToast } from "../Toast/Toast";

const meta: Meta<typeof CreateUserModal> = {
  title: "Componentes/CreateUserModal",
  component: CreateUserModal,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <ToastProvider>
        <div className="flex min-h-screen items-center justify-center bg-page">
          <Story />
        </div>
      </ToastProvider>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof CreateUserModal>;

function Demo() {
  const [open, setOpen] = useState(true);
  const toast = useToast();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="h-11 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white hover:bg-red-600"
      >
        + Nuevo usuario
      </button>
      <CreateUserModal
        open={open}
        onClose={() => setOpen(false)}
        onCreate={(user) => {
          setOpen(false);
          toast({ type: "success", title: "Usuario creado", text: `${user.name} fue registrado correctamente.` });
        }}
      />
    </>
  );
}

export const PorDefecto: Story = { render: () => <Demo /> };
