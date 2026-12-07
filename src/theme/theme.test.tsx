import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// El tema es estado global del módulo: se recarga el módulo en cada prueba
async function load() {
  vi.resetModules();
  return import("./index");
}

function mockSystem(light: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({
    matches: light,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }) as unknown as typeof window.matchMedia;
}

describe("temas (HU-067)", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    mockSystem(false);
  });
  afterEach(() => vi.restoreAllMocks());

  it("sin elección guardada usa el tema oscuro", async () => {
    const t = await load();
    expect(t.getTheme()).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("aplica y recuerda el tema elegido", async () => {
    const t = await load();
    t.setTheme("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem(t.THEME_STORAGE_KEY)).toBe("light");

    const otraVez = await load();
    expect(otraVez.getTheme()).toBe("light");
  });

  it("«Según el sistema» sigue al sistema operativo", async () => {
    mockSystem(true);
    const t = await load();
    t.setTheme("system");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(t.resolveTheme("system")).toBe("light");
  });

  it("ignora un valor guardado inválido", async () => {
    localStorage.setItem("kst-theme", "rosado");
    const t = await load();
    expect(t.getTheme()).toBe("dark");
  });

  it("useTheme se actualiza al cambiar el tema", async () => {
    const t = await load();
    const { result } = renderHook(() => t.useTheme());
    act(() => result.current.setTheme("dim"));
    expect(result.current.theme).toBe("dim");
    expect(result.current.resolved).toBe("dim");
  });

  it("themeMenuItems marca el tema actual", async () => {
    const t = await load();
    const items = t.themeMenuItems("light", () => {});
    expect(items).toHaveLength(4);
    expect(items.find((i) => i.hint)?.id).toBe("tema-light");
  });

  it("el script de inicio aplica el tema guardado", async () => {
    const t = await load();
    localStorage.setItem("kst-theme", "dim");
    new Function(t.THEME_INIT_SCRIPT)();
    expect(document.documentElement.dataset.theme).toBe("dim");
  });
});
