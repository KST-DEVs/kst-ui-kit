import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { WarningTriangle } from "../../icons/WarningTriangle";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastInput {
  type?: ToastType;
  title: string;
  text?: string;
  /** ms visible (default 4000; con acción 5000) */
  duration?: number;
  /** Botón de acción → se vuelve "snackbar" (ej. Deshacer) */
  action?: { label: string; onClick: () => void };
  /** Si llega otro aviso con el mismo grupo, reemplaza al anterior */
  group?: string;
}

interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  text?: string;
  duration: number;
  action?: ToastInput["action"];
  group?: string;
}

const ToastContext = createContext<((t: ToastInput) => void) | null>(null);

/** const toast = useToast(); toast({ type: "success", title: "Guardado" }) */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
  return ctx;
}

/** Igual que useToast, pero devuelve null si no hay <ToastProvider> (para componentes opcionales) */
export function useToastOptional() {
  return useContext(ToastContext);
}

const styles: Record<ToastType, { color: string; icon: ReactNode }> = {
  success: { color: "#16a34a", icon: <path d="M5 12.5l4.5 4.5L19 7.5" /> },
  error: { color: "#dc2626", icon: <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" /> },
  info: { color: "#2563eb", icon: <path d="M12 16v-4M12 8h.01" /> },
  warning: { color: "#d97706", icon: <path d="M12 7v6M12 17h.01" /> },
};

/*
  REGLA 8: todos los mensajes de resultado salen ABAJO A LA DERECHA.

                                ┌──────────────────────────────────────┐
  Toast normal                  │ (✓) Registro eliminado            ✕  │
                                │▬▬▬▬▬▬▬▬▬▬▬▬───────────────────────── │
                                └──────────────────────────────────────┘
                                ┌──────────────────────────────────────┐
  Snackbar (con acción)         │ (✓) Registro eliminado [Deshacer] ✕  │
                                │▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬───────────────────── │
                                └──────────────────────────────────────┘
  · Máximo 3 a la vez · mouse/foco encima = se pausa (y la barra también)
*/
export function ToastProvider({ children, max = 3 }: { children: ReactNode; max?: number }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const [paused, setPaused] = useState<Set<number>>(new Set());
  const seq = useRef(0);
  const timers = useRef(new Map<number, { t: ReturnType<typeof setTimeout>; start: number; left: number }>());

  const dismiss = useCallback((id: number) => {
    const tm = timers.current.get(id);
    if (tm) clearTimeout(tm.t);
    timers.current.delete(id);
    setItems((l) => l.filter((t) => t.id !== id));
  }, []);

  const schedule = useCallback(
    (id: number, ms: number) => {
      timers.current.set(id, { t: setTimeout(() => dismiss(id), ms), start: Date.now(), left: ms });
    },
    [dismiss],
  );

  const pause = (id: number) => {
    const tm = timers.current.get(id);
    if (!tm) return;
    clearTimeout(tm.t);
    tm.left -= Date.now() - tm.start;
    setPaused((s) => new Set(s).add(id));
  };
  const resume = (id: number) => {
    const tm = timers.current.get(id);
    if (!tm) return;
    schedule(id, Math.max(400, tm.left));
    setPaused((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });
  };

  useEffect(() => () => timers.current.forEach((tm) => clearTimeout(tm.t)), []);

  const push = useCallback(
    ({ type = "info", title, text, duration, action, group }: ToastInput) => {
      const id = ++seq.current;
      const ms = duration ?? (action ? 5000 : 4000);
      setItems((l) => {
        const replaced = group ? l.filter((t) => t.group === group) : [];
        replaced.forEach((t) => {
          const tm = timers.current.get(t.id);
          if (tm) clearTimeout(tm.t);
          timers.current.delete(t.id);
        });
        const rest = group ? l.filter((t) => t.group !== group) : l;
        return [...rest.slice(-(max - 1)), { id, type, title, text, duration: ms, action, group }];
      });
      schedule(id, ms);
    },
    [max, schedule],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[100] flex max-w-[calc(100%-2rem)] flex-col items-end gap-3">
            {items.map((t) => (
              <div
                key={t.id}
                role="status"
                onMouseEnter={() => pause(t.id)}
                onMouseLeave={() => resume(t.id)}
                onFocus={() => pause(t.id)}
                onBlur={() => resume(t.id)}
                className={`kst-anim pointer-events-auto relative flex w-[calc(100vw-2rem)] max-w-full animate-[kst-rise_0.22s_ease-out] items-center gap-3 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 py-4 pl-4 pr-3 text-neutral-100 shadow-2xl shadow-black sm:gap-4 ${
                  t.action ? "sm:w-[400px]" : "sm:w-[340px]"
                }`}
              >
                {t.type === "warning" ? (
                  <WarningTriangle size={32} />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ background: styles[t.type].color }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                      {styles[t.type].icon}
                    </svg>
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <strong className="block font-semibold leading-tight">{t.title}</strong>
                  {t.text && <span className="mt-0.5 block text-sm text-neutral-400">{t.text}</span>}
                </span>
                {t.action && (
                  <button
                    type="button"
                    onClick={() => {
                      t.action!.onClick();
                      dismiss(t.id);
                    }}
                    className="h-9 shrink-0 rounded-lg px-3 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-500/10"
                  >
                    {t.action.label}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Cerrar aviso"
                  onClick={() => dismiss(t.id)}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-800 hover:text-neutral-100"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-4 w-4" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
                <span
                  className="kst-anim absolute bottom-0 left-0 h-[3px] w-full origin-left"
                  style={{
                    background: styles[t.type].color,
                    animation: `kst-shrink ${t.duration}ms linear forwards`,
                    animationPlayState: paused.has(t.id) ? "paused" : "running",
                  }}
                />
              </div>
            ))}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
