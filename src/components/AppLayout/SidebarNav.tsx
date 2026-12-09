import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { useDismiss } from "./useDismiss";
import { useStoredState } from "../../hooks";
import { Tooltip } from "../Tooltip";

/** Acción especial de una pantalla (aparece en la búsqueda rápida). Ej: Exportar, Imprimir, Aprobar */
export interface AppAction {
  id: string;
  label: string;
}

export interface AppScreen {
  id: string;
  label: string;
  /** Acciones especiales además de Ver/Crear/Editar/Eliminar */
  actions?: AppAction[];
}

export interface AppModule {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Pantallas del módulo. El número de la derecha es su cantidad */
  screens?: AppScreen[];
  /** Acciones especiales (solo si el módulo no tiene submódulos) */
  actions?: AppAction[];
}

export interface SidebarNavProps {
  modules: AppModule[];
  activeModuleId?: string;
  activeScreenId?: string;
  onSelectModule?: (id: string) => void;
  onSelectScreen?: (moduleId: string, screenId: string) => void;
  searchPlaceholder?: string;
  /** Cerrado parcial: solo íconos (estilo Gmail) */
  collapsed?: boolean;
  /** Se llama cuando, estando cerrado, el usuario pide abrir (clic en módulo o buscador) */
  onExpand?: () => void;
  /** Clave para recordar en el navegador qué módulos quedaron abiertos (null = no recordar) */
  storageKey?: string | null;
}

/*
 ┌──────────────────────────┐
 │ 🔍 Buscar módulo         │
 ├──────────────────────────┤
 │ ⌂  General          3  > │
 │ 🛒 Compras         19  v │  ← abierto
 │      · Órdenes           │
 │      · Proveedores       │
 │ 📦 Inventario      11  > │
 └──────────────────────────┘
*/
const SEARCH = "__buscar__";

export function SidebarNav({
  modules,
  activeModuleId,
  activeScreenId,
  onSelectModule,
  onSelectScreen,
  searchPlaceholder = "Buscar módulo",
  collapsed = false,
  onExpand: _onExpand,
  storageKey = "kst-sidebar-modulos",
}: SidebarNavProps) {
  const [query, setQuery] = useState("");
  // Recuerda qué módulos dejó abiertos o cerrados (se guarda en el navegador)
  const [expanded, setExpanded] = useStoredState<Record<string, boolean>>(storageKey, activeModuleId ? { [activeModuleId]: true } : {});

  // Emergente de submódulos (modo comprimido)
  const [flyout, setFlyout] = useState<{ id: string; top: number; left: number } | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const closeFlyout = useCallback(() => setFlyout(null), []);
  useDismiss(railRef, !!flyout, closeFlyout);

  const q = query.trim().toLowerCase();

  // Filtra módulos y pantallas según la búsqueda
  const filtered = useMemo(() => {
    if (!q) return modules;
    return modules
      .map((m) => {
        const moduleMatch = m.label.toLowerCase().includes(q);
        const screens = moduleMatch
          ? m.screens
          : m.screens?.filter((s) => s.label.toLowerCase().includes(q));
        return { ...m, screens };
      })
      .filter((m) => m.label.toLowerCase().includes(q) || (m.screens && m.screens.length > 0));
  }, [modules, q]);

  const toggle = (m: AppModule) => {
    if (m.screens && m.screens.length > 0) {
      setExpanded((e) => ({ ...e, [m.id]: !e[m.id] }));
    }
    onSelectModule?.(m.id);
  };

  /*
   Cerrado parcial (estilo Gmail):
   ┌────┐
   │ 🐙 │  logo 40x40
   ├────┤
   │ 🔍 │
   │[⌂]●│  activo
   │ ☰  │
   │ ☆  │
   └────┘
  */
  if (collapsed) {
    const flyMod = flyout && flyout.id !== SEARCH ? modules.find((m) => m.id === flyout.id) : undefined;

    return (
      <div ref={railRef} className="flex min-h-0 flex-1 flex-col">
        <nav
          onScroll={closeFlyout}
          className="kst-scroll flex flex-1 flex-col items-center gap-2 overflow-y-auto py-3"
        >
          <Tooltip side="right" text={searchPlaceholder}>
          <button
            type="button"
            aria-label={searchPlaceholder}
            aria-expanded={flyout?.id === SEARCH}
            onClick={(e) => {
              if (flyout?.id === SEARCH) return setFlyout(null);
              const r = e.currentTarget.getBoundingClientRect();
              const bar = railRef.current?.getBoundingClientRect();
              setFlyout({ id: SEARCH, top: r.top, left: (bar?.right ?? r.right) + 16 });
            }}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              flyout?.id === SEARCH ? "bg-neutral-800 text-neutral-100" : "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-100"
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          </button>
          </Tooltip>
          <div className="my-1 w-8 border-t border-neutral-800" />
          {modules.map((m) => {
            const isActive = m.id === activeModuleId;
            const isOpen = flyout?.id === m.id;
            return (
              <Tooltip key={m.id} side="right" text={m.label}>
              <button
                type="button"
                aria-label={m.label}
                aria-expanded={isOpen}
                onClick={(e) => {
                  if (!m.screens?.length) {
                    onSelectModule?.(m.id);
                    setFlyout(null);
                    return;
                  }
                  if (isOpen) return setFlyout(null);
                  // Se ubica afuera de la barra (borde derecho del sidebar + 16px)
                  const r = e.currentTarget.getBoundingClientRect();
                  const bar = railRef.current?.getBoundingClientRect();
                  setFlyout({ id: m.id, top: r.top, left: (bar?.right ?? r.right) + 16 });
                }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                  isActive || isOpen ? "bg-red-500/15 text-red-600 dark:text-red-400" : "text-red-500 hover:bg-neutral-800"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center">{m.icon}</span>
              </button>
              </Tooltip>
            );
          })}
        </nav>

        {/* EMERGENTE DE BÚSQUEDA */}
        {flyout?.id === SEARCH && (
          <div
            role="dialog"
            aria-label={searchPlaceholder}
            style={{ top: flyout.top, left: flyout.left }}
            className="fixed z-50 w-72 rounded-xl border border-neutral-800 bg-neutral-950 p-2 shadow-2xl shadow-black"
          >
            <label className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 focus-within:border-neutral-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 text-neutral-500">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                autoFocus
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
              />
            </label>

            <div className="kst-scroll mt-2 max-h-80 overflow-y-auto">
              {filtered.length === 0 && (
                <p className="px-3 py-4 text-center text-sm text-neutral-500">Sin resultados</p>
              )}
              {filtered.map((m) => (
                <div key={m.id} className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (m.screens?.length) return;
                      onSelectModule?.(m.id);
                      setFlyout(null);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs font-semibold uppercase tracking-wider text-neutral-500"
                  >
                    <span className="flex h-4 w-4 items-center justify-center text-red-500">{m.icon}</span>
                    {m.label}
                  </button>
                  {m.screens?.map((sc) => {
                    const active = sc.id === activeScreenId;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => {
                          onSelectModule?.(m.id);
                          onSelectScreen?.(m.id, sc.id);
                          setQuery("");
                          setFlyout(null);
                        }}
                        className={`block w-full truncate rounded-md px-3 py-2 pl-9 text-left text-sm ${
                          active ? "bg-red-500/10 font-medium text-red-600 dark:text-red-400" : "text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
                        }`}
                      >
                        {sc.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EMERGENTE DE SUBMÓDULOS (afuera, a la derecha del ícono) */}
        {flyMod && flyout && (
          <div
            role="menu"
            style={{ top: flyout.top, left: flyout.left }}
            className="fixed z-50 w-60 rounded-xl border border-neutral-800 bg-neutral-950 p-3 shadow-2xl shadow-black"
          >
            {/* Título centrado */}
            <p className="pb-3 text-center text-xs font-semibold uppercase tracking-wider text-neutral-500">
              {flyMod.label}
            </p>

            {/* Submódulos con el mismo estilo que en el menú expandido */}
            <div className="select-none space-y-0.5">
              {flyMod.screens!.map((sc) => {
                const active = sc.id === activeScreenId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectModule?.(flyMod.id);
                      onSelectScreen?.(flyMod.id, sc.id);
                      setFlyout(null);
                    }}
                    className={`block w-full truncate rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? "bg-red-500/10 font-medium text-red-600 dark:text-red-400"
                        : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
                    }`}
                  >
                    {sc.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* BUSCADOR */}
      <div className="shrink-0 p-3 pb-2">
        <label className="flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2.5 focus-within:border-neutral-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 text-neutral-500">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
          />
        </label>
      </div>

      {/* MÓDULOS (con scroll) */}
      <nav className="kst-scroll flex-1 overflow-y-auto px-3 pb-3">
        {filtered.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-neutral-500">Sin resultados</p>
        )}

        {filtered.map((m) => {
          const count = m.screens?.length ?? 0;
          const isOpen = q ? true : !!expanded[m.id];
          const isActive = m.id === activeModuleId;

          return (
            <div key={m.id} className="mb-1">
              <button
                type="button"
                onClick={() => toggle(m)}
                aria-expanded={count > 0 ? isOpen : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                  isActive ? "bg-neutral-800 text-neutral-100" : "text-neutral-200 hover:bg-neutral-900 hover:text-neutral-100"
                }`}
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center text-red-500">{m.icon}</span>
                <span className="flex-1 truncate text-sm font-semibold">{m.label}</span>
                {count > 0 && (
                  <>
                    <span className="text-xs font-semibold text-neutral-500">{count}</span>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform ${isOpen ? "rotate-90" : ""}`}
                    >
                      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>

              {/* PANTALLAS */}
              {isOpen && count > 0 && (
                <div className="ml-5 mt-1 space-y-0.5 border-l border-neutral-800 pl-4">
                  {m.screens!.map((s) => {
                    const active = s.id === activeScreenId;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onSelectScreen?.(m.id, s.id)}
                        className={`block w-full truncate rounded-md px-3 py-2 text-left text-sm transition-colors ${
                          active
                            ? "bg-red-500/10 font-medium text-red-600 dark:text-red-400"
                            : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200"
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
