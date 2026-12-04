import { useMemo, useState, type ReactNode } from "react";

export interface AppScreen {
  id: string;
  label: string;
}

export interface AppModule {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Pantallas del módulo. El número de la derecha es su cantidad */
  screens?: AppScreen[];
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
}

/*
 ┌──────────────────────────┐
 │ 🔍 Buscar pantalla       │
 ├──────────────────────────┤
 │ ⌂  General          3  > │
 │ 🛒 Compras         19  v │  ← abierto
 │      · Órdenes           │
 │      · Proveedores       │
 │ 📦 Inventario      11  > │
 └──────────────────────────┘
*/
export function SidebarNav({
  modules,
  activeModuleId,
  activeScreenId,
  onSelectModule,
  onSelectScreen,
  searchPlaceholder = "Buscar pantalla",
  collapsed = false,
  onExpand,
}: SidebarNavProps) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>(
    activeModuleId ? { [activeModuleId]: true } : {},
  );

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
    return (
      <nav className="kst-scroll flex flex-1 flex-col items-center gap-2 overflow-y-auto py-3">
        <button
          type="button"
          title={searchPlaceholder}
          aria-label={searchPlaceholder}
          onClick={onExpand}
          className="flex h-11 w-11 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-800 hover:text-white"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
        </button>
        <div className="my-1 w-8 border-t border-neutral-800" />
        {modules.map((m) => {
          const isActive = m.id === activeModuleId;
          return (
            <button
              key={m.id}
              type="button"
              title={m.label}
              aria-label={m.label}
              onClick={() => {
                setExpanded((e) => ({ ...e, [m.id]: true }));
                onSelectModule?.(m.id);
                onExpand?.();
              }}
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                isActive ? "bg-red-950/60 text-red-400" : "text-red-500 hover:bg-neutral-800"
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center">{m.icon}</span>
            </button>
          );
        })}
      </nav>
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
                  isActive ? "bg-neutral-800 text-white" : "text-neutral-200 hover:bg-neutral-900"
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
                            ? "bg-red-950/50 font-medium text-red-400"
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
