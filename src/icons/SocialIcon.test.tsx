import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SocialIcon, socialNetworks } from "./SocialIcon";

describe("SocialIcon", () => {
  it("renderiza todas las redes con nombre accesible", () => {
    render(
      <div>
        {socialNetworks.map((name) => (
          <SocialIcon key={name} name={name} />
        ))}
      </div>,
    );
    expect(screen.getByRole("img", { name: "Facebook" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "X" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "WhatsApp" })).toBeInTheDocument();
  });

  it("usa el color de marca por defecto y currentColor en monocromático", () => {
    const { rerender } = render(<SocialIcon name="facebook" />);
    expect(screen.getByRole("img", { name: "Facebook" })).toHaveAttribute("fill", "#0866FF");
    rerender(<SocialIcon name="facebook" variant="mono" />);
    expect(screen.getByRole("img", { name: "Facebook" })).toHaveAttribute("fill", "currentColor");
  });
});
