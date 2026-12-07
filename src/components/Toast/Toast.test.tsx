import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "./Toast";

function BasicDemo() {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({ type: "success", title: "Registro guardado", text: "Todo salió bien." })
      }
    >
      Lanzar aviso
    </button>
  );
}

function ActionDemo({ onUndo }: { onUndo: () => void }) {
  const toast = useToast();
  return (
    <button
      type="button"
      onClick={() =>
        toast({
          type: "success",
          title: "Registro eliminado",
          action: { label: "Deshacer", onClick: onUndo },
        })
      }
    >
      Eliminar
    </button>
  );
}

describe("Toast", () => {
  it("muestra un aviso y se puede cerrar", async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <BasicDemo />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Lanzar aviso" }));
    expect(await screen.findByText("Registro guardado")).toBeInTheDocument();
    expect(screen.getByText("Todo salió bien.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cerrar aviso" }));
    await waitFor(() => {
      expect(screen.queryByText("Registro guardado")).not.toBeInTheDocument();
    });
  });

  it("ejecuta la acción Deshacer", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();

    render(
      <ToastProvider>
        <ActionDemo onUndo={onUndo} />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Eliminar" }));
    await user.click(await screen.findByRole("button", { name: "Deshacer" }));

    expect(onUndo).toHaveBeenCalledTimes(1);
  });

  it("reemplaza avisos del mismo grupo", async () => {
    const user = userEvent.setup();

    function GroupDemo() {
      const toast = useToast();
      return (
        <button
          type="button"
          onClick={() =>
            toast({
              type: "info",
              title: `Aviso ${Date.now()}`,
              group: "demo",
            })
          }
        >
          Lanzar
        </button>
      );
    }

    render(
      <ToastProvider>
        <GroupDemo />
      </ToastProvider>,
    );

    const button = screen.getByRole("button", { name: "Lanzar" });
    await user.click(button);
    await user.click(button);

    await waitFor(() => {
      expect(screen.getAllByRole("status")).toHaveLength(1);
    });
  });
});
