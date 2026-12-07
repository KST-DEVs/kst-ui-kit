import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { ConfirmDialog, Modal, ModalButton } from "./Modal";
import { ToastProvider, useToast } from "../Toast";

const meta: Meta<typeof Modal> = {
  title: "Componentes/Modal",
  component: Modal,
  parameters: { layout: "fullscreen" },
  decorators: [(S) => <ToastProvider><div className="flex min-h-screen items-center justify-center bg-page"><S /></div></ToastProvider>],
};

export default meta;
type Story = StoryObj<typeof Modal>;

function EliminarDemo() {
  const [open, setOpen] = useState(true);
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-11 rounded-lg border border-neutral-700 px-5 text-sm font-semibold text-neutral-200 hover:bg-neutral-900">
        Volver a abrir el modal
      </button>
      <ConfirmDialog
        open={open}
        title="Eliminar registro"
        message="Esta acción no se puede deshacer. Haz clic fuera o pulsa Esc para cerrar."
        onCancel={() => {
          setOpen(false);
          toast({ type: "error", title: "Eliminación cancelada", text: "El registro sigue activo." });
        }}
        onConfirm={() => {
          setOpen(false);
          toast({ type: "success", title: "Registro eliminado", text: "Se borró de forma permanente." });
        }}
      />
    </>
  );
}
export const Eliminar: Story = { render: () => <EliminarDemo /> };

function GenericoDemo() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-11 rounded-lg bg-red-700 px-5 text-sm font-semibold text-white">
        Abrir modal
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Editar registro"
        footer={
          <>
            <ModalButton autoFocus onClick={() => setOpen(false)}>Cancelar</ModalButton>
            <ModalButton tone="primary" onClick={() => setOpen(false)}>Guardar</ModalButton>
          </>
        }
      >
        Aquí va cualquier contenido: formularios, detalles, imágenes…
      </Modal>
    </>
  );
}
export const Generico: Story = { render: () => <GenericoDemo /> };

export const ReducirMovimiento: Story = {
  name: "Reducir movimiento",
  render: () => <GenericoDemo />,
  parameters: {
    docs: {
      description: {
        story:
          "Prueba con `prefers-reduced-motion: reduce` activo (sistema o DevTools > Rendering > Emulate CSS media feature prefers-reduced-motion). El modal debe aparecer sin animación, pero seguir funcionando al instante.",
      },
    },
  },
};
