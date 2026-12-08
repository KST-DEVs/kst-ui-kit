import { useSyncExternalStore } from "react";

/*
  Temas (HU-001)
  ──────────────
  · Los colores salen de variables CSS (--color-neutral-50 … --color-neutral-950).
    Cada tema solo cambia esas variables en src/styles/index.css: los componentes no cambian.
  · <html data-theme="dark | dim | light"> elige el tema que se ve.
  · La elección del usuario se guarda en el navegador (localStorage "kst-theme").
*/

/** Tema elegido por el usuario */
export type Theme = "dark" | "dim" | "light" | "system";
/** Tema que realmente se ve ("system" se convierte en "dark" o "light") */
export type ResolvedTheme = Exclude<Theme, "system">;

export const THEME_STORAGE_KEY = "kst-theme";
/** Tema por defecto si el usuario nunca eligió */
export const DEFAULT_THEME: Theme = "dark";

/** Nombres para mostrar */
export const THEME_LABELS: Record<Theme, string> = {
  dark: "Oscuro",
  dim: "Claro-oscuro",
  light: "Claro",
  system: "Según el sistema",
};

export const THEMES: Theme[] = ["dark", "dim", "light", "system"];

const isTheme = (v: unknown): v is Theme => typeof v === "string" && (THEMES as string[]).includes(v);

function readStored(): Theme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(v) ? v : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function systemPrefersLight() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: light)").matches
    : false;
}

/** Convierte "system" en el tema real según el sistema operativo */
export function resolveTheme(theme: Theme): ResolvedTheme {
  if (theme !== "system") return theme;
  return systemPrefersLight() ? "light" : "dark";
}

function apply(theme: Theme) {
  if (typeof document === "undefined") return;
  const resolved = resolveTheme(theme);
  document.documentElement.dataset.theme = resolved;
}

/* ── Estado global (como los sonidos): una sola fuente para toda la app ── */
let current: Theme = readStored();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

apply(current);

/** Tema elegido actualmente */
export function getTheme(): Theme {
  return current;
}

/** Cambia el tema, lo aplica y lo recuerda */
export function setTheme(theme: Theme) {
  current = theme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // sin almacenamiento disponible (modo privado, etc.)
  }
  apply(theme);
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Si el usuario eligió "Según el sistema", seguir los cambios del sistema operativo
  const mq = typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-color-scheme: light)")
    : null;
  const onSystem = () => {
    if (current === "system") {
      apply(current);
      listener();
    }
  };
  // Otra pestaña cambió el tema
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) {
      current = isTheme(e.newValue) ? e.newValue : DEFAULT_THEME;
      apply(current);
      listener();
    }
  };
  mq?.addEventListener("change", onSystem);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    mq?.removeEventListener("change", onSystem);
    window.removeEventListener("storage", onStorage);
  };
}

/**
  Tema actual + función para cambiarlo.
  const { theme, resolved, setTheme } = useTheme();
*/
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => DEFAULT_THEME);
  return { theme, resolved: resolveTheme(theme), setTheme };
}

/**
  Opciones listas para el menú de usuario del AppLayout:
  userMenu={[ ...otras, ...themeMenuItems(theme, setTheme) ]}
*/
export function themeMenuItems(theme: Theme, onChange: (t: Theme) => void = setTheme) {
  return THEMES.map((t, i) => ({
    id: `tema-${t}`,
    label: `Tema ${THEME_LABELS[t].toLowerCase()}`,
    hint: t === theme ? "✓ Actual" : undefined,
    dividerBefore: i === 0,
    keepOpen: true,
    onClick: () => onChange(t),
  }));
}

/**
  Script para el <head> del index.html de la app (antes del CSS):
  aplica el tema guardado ANTES de que React cargue, así la página no parpadea.
  <script>{THEME_INIT_SCRIPT}</script>  ó  copiarlo tal cual en index.html
*/
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(["dark","dim","light","system"].indexOf(t)<0)t="${DEFAULT_THEME}";if(t==="system")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t}catch(e){}})();`;
