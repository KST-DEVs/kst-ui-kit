import { useMemo, useState } from "react";
import type { AppNotification } from "../AppLayout/NotificationBell";

export interface NotificationsPageProps {
  notifications: AppNotification[];
  /** Marcar una como leída (botón ✓✓) */
  onMarkRead?: (id: string) => void;
  /** Marcar todas como leídas (botón ✉) */
  onMarkAllRead?: () => void;
  /** Ver detalle (botón 👁) */
  onView?: (id: string) => void;
  muted?: boolean;
  onToggleMute?: () => void;
}

type Filter = "todas" | "nuevas" | "leidas";

/*
 ┌─────────────────────────────────────────────────────────────────────┐
 │ [🔍 Buscar por título, mensaje, tipo o empresa…  ] [🔍] [Filtros] │ [✉] [Silenciar] │
 └─────────────────────────────────────────────────────────────────────┘
 ┌────────┬───────────┬──────────┬────────────────────────────┬─────────┐
 │ Estado │ Fecha     │ Empresa  │ Notificación               │ Acciones│
 ├────────┼───────────┼──────────┼────────────────────────────┼─────────┤
 │●Nueva  │ 3/12/26   │ Empresa  │ TIPO                       │ [👁][✓✓]│
 │        │           │          │ Título                     │         │
 │        │           │          │ Mensaje…                   │         │
 └────────┴───────────┴──────────┴────────────────────────────┴─────────┘
*/
export function NotificationsPage({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onView,
  muted = false,
  onToggleMute,
}: NotificationsPageProps) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  const [typeFilter, setTypeFilter] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Tipos disponibles, sacados de las notificaciones
  const types = useMemo(
    () => [...new Set(notifications.map((n) => n.type).filter(Boolean))] as string[],
    [notifications],
  );
  const hasFilters = filter !== "todas" || typeFilter !== "";

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notifications.filter((n) => {
      if (filter === "nuevas" && n.read) return false;
      if (filter === "leidas" && !n.read) return false;
      if (typeFilter && n.type !== typeFilter) return false;
      if (!q) return true;
      return [n.title, n.description, n.type, n.company].some((v) => v?.toLowerCase().includes(q));
    });
  }, [notifications, query, filter, typeFilter]);

  const btn =
    "flex h-11 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800";

  return (
    <div className="space-y-4">
      {/* ===== BARRA DE HERRAMIENTAS ===== */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-3">
        <form
          className="flex min-w-60 flex-1 gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(text);
          }}
        >
          <label className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 focus-within:border-neutral-500">
            <SearchIcon className="h-4 w-4 shrink-0 text-neutral-500" />
            <input
              type="search"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (e.target.value === "") setQuery("");
              }}
              placeholder="Buscar por título, mensaje, tipo o empresa…"
              className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            />
          </label>
          <button type="submit" aria-label="Buscar" className="flex h-11 w-12 items-center justify-center rounded-lg bg-red-700 text-white hover:bg-red-600">
            <SearchIcon className="h-5 w-5" />
          </button>
        </form>

        {/* BOTÓN FILTROS */}
        <button
          type="button"
          onClick={() => setFiltersOpen((v) => !v)}
          aria-expanded={filtersOpen}
          className={`${btn} ${filtersOpen ? "border-red-700 text-red-400" : ""}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="h-4 w-4">
            <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />
          </svg>
          Filtros
          {hasFilters && <span className="h-2 w-2 rounded-full bg-red-600" />}
        </button>

        <div className="hidden h-8 w-px bg-neutral-800 sm:block" />

        <button type="button" onClick={onMarkAllRead} title="Marcar todas como leídas" aria-label="Marcar todas como leídas" className={`${btn} w-12 px-0`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className="h-5 w-5">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
        </button>

        <button type="button" onClick={onToggleMute} className={`${btn} ${muted ? "border-red-900 text-red-400" : ""}`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M6 8a6 6 0 0 1 9.3-5M18 8c0 7 3 9 3 9H9" />
            <path d="M6 8c0 7-3 9-3 9h3" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            <path d="m2 2 20 20" />
          </svg>
          {muted ? "Silenciado" : "Silenciar"}
        </button>
      </div>

      {/* ===== PANEL DE FILTROS (baja al pulsar "Filtros") ===== */}
      {filtersOpen && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
          <SelectField
            label="Estado"
            value={filter}
            onChange={(v) => setFilter(v as Filter)}
            options={[
              ["todas", "Todas"],
              ["nuevas", "Nuevas"],
              ["leidas", "Leídas"],
            ]}
          />
          <SelectField
            label="Tipo"
            value={typeFilter}
            onChange={setTypeFilter}
            options={[["", "Todos los tipos"], ...types.map((t) => [t, t] as [string, string])]}
          />
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setFilter("todas");
                setTypeFilter("");
              }}
              className="h-11 px-2 text-sm text-neutral-400 hover:text-white"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* ===== TABLA ===== */}
      <div className="overflow-x-auto rounded-xl border border-neutral-800">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              <th className="px-5 py-4 font-medium">Estado</th>
              <th className="px-5 py-4 font-medium">Fecha</th>
              <th className="px-5 py-4 font-medium">Empresa</th>
              <th className="px-5 py-4 font-medium">Notificación</th>
              <th className="px-5 py-4 text-center font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-neutral-500">
                  No hay notificaciones
                </td>
              </tr>
            )}
            {rows.map((n) => (
              <tr key={n.id} className={n.read ? "bg-neutral-950" : "bg-neutral-900/60"}>
                <td className="px-5 py-5 align-middle">
                  {n.read ? (
                    <span className="inline-flex items-center gap-2 rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-400">
                      Leída
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-full bg-red-950/60 px-3 py-1 text-xs font-semibold text-red-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-red-500" /> Nueva
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-5 text-neutral-300">{n.date}</td>
                <td className="px-5 py-5 text-neutral-300">{n.company ?? "—"}</td>
                <td className="px-5 py-5">
                  {n.type && <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{n.type}</p>}
                  <p className={`mt-0.5 font-semibold ${n.read ? "text-neutral-300" : "text-white"}`}>{n.title}</p>
                  {n.description && (
                    <p className={`mt-0.5 text-neutral-400 ${expanded[n.id] ? "" : "line-clamp-2"}`}>{n.description}</p>
                  )}
                </td>
                <td className="px-5 py-5">
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      title="Ver"
                      aria-label="Ver"
                      onClick={() => {
                        setExpanded((e) => ({ ...e, [n.id]: !e[n.id] }));
                        onView?.(n.id);
                      }}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 hover:bg-neutral-800"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      title="Marcar como leída"
                      aria-label="Marcar como leída"
                      disabled={n.read}
                      onClick={() => onMarkRead?.(n.id)}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-800 text-neutral-300 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <path d="m2 12 5 5L18 6" />
                        <path d="m12 16 1 1L22 8" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="flex w-full flex-col gap-1.5 sm:w-80">
      <span className="text-sm text-neutral-400">{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full appearance-none rounded-lg border border-neutral-800 bg-neutral-900 px-4 pr-10 text-sm font-medium text-neutral-100 focus:border-neutral-500 focus:outline-none"
        >
          {options.map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500">
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}
