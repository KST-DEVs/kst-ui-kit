import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { AppModule } from "../AppLayout/SidebarNav";

export type CommandGroup = "Módulos" | "Pantallas" | "Acciones" | (string & {});

export interface CommandItem {
  id: string;
  label: string;
  /** Grupo donde aparece (Módulos, Pantallas, Acciones…) */
  group: CommandGroup;
  /** Ruta que se muestra a la derecha. Ej: "Seguridad › Usuarios" */
  hint?: string;
  icon?: ReactNode;
  /** Palabras extra para la búsqueda */
  keywords?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
}

/** Quita tildes y pasa a minúsculas: "Configuración" → "configuracion" */
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Todas las palabras de la búsqueda deben aparecer (en cualquier orden) */
function matches(item: CommandItem, words: string[]) {
  const text = norm(`${item.label} ${item.hint ?? ""} ${item.keywords ?? ""} ${item.group}`);
  return words.every((w) => text.includes(w));
}

/*
 ░░░░░░░░░░░░░░░░░ fondo oscuro (clic = cerrar) ░░░░░░░░░░░░░░░░░
 ░░  ┌────────────────────────────────────────────────┐  ░░
 ░░  │ 🔍 Buscar pantallas y acciones…           Esc  │  ░░
 ░░  ├────────────────────────────────────────────────┤  ░░
 ░░  │ PANTALLAS                                      │  ░░
 ░░  │ ▌Usuarios                  Seguridad › Usuarios│  ░░ ← activo (↑ ↓)
 ░░  │  Usuarios                  Seguridad           │  ░░
 ░░  │ ACCIONES                                       │  ░░
 ░░  │  Exportar                  Ejemplo › Pruebas   │  ░░
 ░░  ├────────────────────────────────────────────────┤  ░░
 ░░  │ ↑↓ navegar   ↵ abrir   Esc cerrar              │  ░░
 ░░  └────────────────────────────────────────────────┘  ░░
*/
export function CommandPalette({ open, ...rest }: CommandPaletteProps) {
  // Se monta solo al abrir: así cada apertura empieza limpia
  if (!open || typeof document === "undefined") return null;
  return <PaletteDialog {...rest} />;
}

function PaletteDialog({ onClose, items, placeholder = "Buscar pantallas y acciones…" }: Omit<CommandPaletteProps, "open">) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const baseId = useId();

  // Al abrir enfoca el buscador; al cerrar devuelve el foco a donde estaba
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    return () => prev?.focus?.();
  }, []);

  const results = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean);
    return words.length ? items.filter((i) => matches(i, words)) : items;
  }, [items, query]);

  // Grupos en el orden en que aparecen
  const groups = useMemo(() => {
    const map = new Map<string, { item: CommandItem; index: number }[]>();
    results.forEach((item, index) => {
      const g = map.get(item.group) ?? [];
      g.push({ item, index });
      map.set(item.group, g);
    });
    return [...map.entries()];
  }, [results]);

  // El activo nunca se sale de la lista
  const current = Math.min(active, Math.max(0, results.length - 1));
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${current}"]`)?.scrollIntoView({ block: "nearest" });
  }, [current]);

  const run = (item?: CommandItem) => {
    if (!item) return;
    onClose();
    item.onSelect();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const last = results.length - 1;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive(current >= last ? 0 : current + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive(current <= 0 ? last : current - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(last);
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[current]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "Tab") {
      // El foco se queda en el buscador (todo se maneja con flechas)
      e.preventDefault();
    }
  };

  const optionId = (i: number) => `${baseId}-op-${i}`;
  const listId = `${baseId}-lista`;

  return createPortal(
    <div
      className="kst-anim fixed inset-0 z-[95] flex animate-[kst-fade_0.15s_ease-out] items-start justify-center bg-black/70 p-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Búsqueda rápida"
        className="kst-anim flex max-h-[70vh] w-full max-w-xl animate-[kst-pop_0.18s_ease-out] flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 text-neutral-100 shadow-2xl shadow-black"
      >
        {/* BUSCADOR */}
        <div className="flex shrink-0 items-center gap-3 border-b border-neutral-800 px-5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5 shrink-0 text-neutral-500" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder={placeholder}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={results.length ? optionId(current) : undefined}
            className="h-16 min-w-0 flex-1 bg-transparent text-base text-neutral-100 outline-none placeholder:text-neutral-500"
          />
          <kbd className="shrink-0 rounded-md border border-neutral-700 px-2 py-0.5 text-xs text-neutral-400">Esc</kbd>
        </div>

        {/* RESULTADOS */}
        <div ref={listRef} id={listId} role="listbox" aria-label="Resultados" className="kst-scroll min-h-0 flex-1 overflow-y-auto py-2">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="font-semibold text-neutral-200">Sin resultados</p>
              <p className="mt-1 text-sm text-neutral-500">
                No hay pantallas ni acciones que coincidan con «{query}».
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="mt-4 h-9 rounded-lg border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800"
              >
                Limpiar búsqueda
              </button>
            </div>
          ) : (
            groups.map(([group, entries]) => (
              <div key={group} role="group" aria-label={group}>
                <p className="select-none px-5 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{group}</p>
                {entries.map(({ item, index }) => {
                  const isActive = index === current;
                  return (
                    <div
                      key={`${item.group}-${item.id}`}
                      id={optionId(index)}
                      data-index={index}
                      role="option"
                      aria-selected={isActive}
                      onMouseMove={() => !isActive && setActive(index)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => run(item)}
                      className={`relative mx-2 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
                        isActive ? "bg-neutral-800 text-neutral-100" : "text-neutral-300"
                      }`}
                    >
                      {isActive && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-full bg-red-600" />}
                      {item.icon && <span className="flex h-5 w-5 shrink-0 items-center justify-center text-neutral-400">{item.icon}</span>}
                      <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      {item.hint && <span className="shrink-0 truncate text-xs text-neutral-500">{item.hint}</span>}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* AYUDA DE TECLADO */}
        <div className="flex shrink-0 select-none items-center gap-5 border-t border-neutral-800 px-5 py-3 text-xs text-neutral-500">
          <span>
            <kbd className="font-sans">↑↓</kbd> navegar
          </span>
          <span>
            <kbd className="font-sans">↵</kbd> abrir
          </span>
          <span>
            <kbd className="font-sans">Esc</kbd> cerrar
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Abre la paleta con Ctrl+K (o ⌘K en Mac). Llama a toggle() en cada atajo. */
export function useCommandShortcut(toggle: () => void, enabled = true) {
  const ref = useRef(toggle);
  useEffect(() => {
    ref.current = toggle;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [enabled]);
}

export interface ModuleCommandHandlers {
  onSelectModule?: (moduleId: string) => void;
  onSelectScreen?: (moduleId: string, screenId: string) => void;
  /** screenId = null cuando la acción es de un módulo sin submódulos */
  onAction?: (moduleId: string, screenId: string | null, actionId: string) => void;
}

/** Convierte los módulos del menú en comandos: módulos, pantallas y acciones especiales */
export function buildModuleCommands(modules: AppModule[], h: ModuleCommandHandlers): CommandItem[] {
  const out: CommandItem[] = [];
  for (const m of modules) {
    const screens = m.screens ?? [];
    // Módulos sin submódulos se abren directo (como en el menú)
    if (!screens.length) {
      out.push({ id: `m:${m.id}`, label: m.label, group: "Módulos", icon: m.icon, onSelect: () => h.onSelectModule?.(m.id) });
    }
    for (const s of screens) {
      out.push({
        id: `s:${m.id}/${s.id}`,
        label: s.label,
        group: "Pantallas",
        hint: m.label,
        icon: m.icon,
        onSelect: () => h.onSelectScreen?.(m.id, s.id),
      });
    }
    if (h.onAction) {
      for (const a of m.actions ?? []) {
        out.push({ id: `a:${m.id}/${a.id}`, label: a.label, group: "Acciones", hint: m.label, onSelect: () => h.onAction?.(m.id, null, a.id) });
      }
      for (const s of screens) {
        for (const a of s.actions ?? []) {
          out.push({
            id: `a:${m.id}/${s.id}/${a.id}`,
            label: a.label,
            group: "Acciones",
            hint: `${m.label} › ${s.label}`,
            onSelect: () => h.onAction?.(m.id, s.id, a.id),
          });
        }
      }
    }
  }
  // Orden fijo de grupos: Módulos, Pantallas, Acciones
  const order = ["Módulos", "Pantallas", "Acciones"];
  return out.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
}
