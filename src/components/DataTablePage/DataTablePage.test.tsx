import { describe, expect, it } from "vitest";
import { escapeCsvCell } from "./DataTablePage";

describe("escapeCsvCell (HU-052)", () => {
  it("escapa valores que empiezan con = + - @ para evitar fórmulas", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("\"'=SUM(A1:A2)\"");
    expect(escapeCsvCell("+123")).toBe("\"'+123\"");
    expect(escapeCsvCell("-45")).toBe("\"'-45\"");
    expect(escapeCsvCell("@usuario")).toBe("\"'@usuario\"");
  });

  it("mantiene valores normales y escapa comillas", () => {
    expect(escapeCsvCell("Hola")).toBe('"Hola"');
    expect(escapeCsvCell('Dijo "hola"')).toBe('"Dijo ""hola"""');
  });
});
