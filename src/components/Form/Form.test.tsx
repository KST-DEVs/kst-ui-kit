import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Select } from "./Form";

describe("Select", () => {
  it("abre la lista, navega con flechas y elige con Enter", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Select
        ariaLabel="Rol"
        value=""
        onChange={onChange}
        options={[
          ["admin", "Administrador"],
          ["seller", "Vendedor"],
        ]}
      />,
    );

    const combo = screen.getByRole("combobox", { name: "Rol" });
    await user.click(combo);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{ArrowDown}{Enter}");

    expect(onChange).toHaveBeenCalledWith("seller");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("elige una opción con el mouse", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Select
        ariaLabel="Rol"
        value=""
        onChange={onChange}
        options={[
          ["admin", "Administrador"],
          ["seller", "Vendedor"],
        ]}
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Rol" }));
    await user.click(screen.getByText("Administrador"));

    expect(onChange).toHaveBeenCalledWith("admin");
  });

  it("cierra con Escape sin cambiar el valor", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <Select
        ariaLabel="Rol"
        value="admin"
        onChange={onChange}
        options={[
          ["admin", "Administrador"],
          ["seller", "Vendedor"],
        ]}
      />,
    );

    await user.click(screen.getByRole("combobox", { name: "Rol" }));
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });
});
