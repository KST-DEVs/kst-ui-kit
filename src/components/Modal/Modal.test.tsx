import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ConfirmDialog, Modal } from "./Modal";

describe("Modal", () => {
  it("muestra el título y el contenido", () => {
    render(
      <Modal open title="Detalle del registro" onClose={() => undefined}>
        Contenido del modal
      </Modal>,
    );

    expect(screen.getByRole("dialog", { name: "Detalle del registro" })).toBeInTheDocument();
    expect(screen.getByText("Contenido del modal")).toBeInTheDocument();
  });

  it("se cierra con Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal open title="Detalle" onClose={onClose}>
        Contenido
      </Modal>,
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("se cierra con el botón ✕", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <Modal open title="Detalle" onClose={onClose}>
        Contenido
      </Modal>,
    );

    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ConfirmDialog enfoca Cancelar y confirma la acción", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    render(
      <ConfirmDialog
        open
        title="Eliminar registro"
        message="Esta acción se puede deshacer."
        onCancel={() => undefined}
        onConfirm={onConfirm}
      />,
    );

    const cancel = screen.getByRole("button", { name: "Cancelar" });
    expect(cancel).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
