import { useEffect, useMemo, useState, type ReactNode } from "react";
import { EmptyAction, EmptyState } from "../EmptyState";
import { SkeletonRows } from "../Skeleton";
import { Tooltip } from "../Tooltip";
import { Select, SelectField } from "../Form";
import { Icon } from "../../icons";

export interface DataColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "center";
}

export interface DataFilter<T> {
  key: string;
  label: string;
  /** [valor, texto]. El primero suele ser "Todos" con valor "" */
  options: [string, string][];
  match: (row: T, value: string) => boolean;
}

export interface DataTablePageProps<T> {
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  /** Texto donde busca el buscador */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  filters?: DataFilter<T>[];
  /** Botones extra a la derecha de la barra (ej. "+ Nuevo") */
  toolbarActions?: ReactNode;
  /** Primera vez (no hay ningún registro) */
  emptyTitle?: string;
  emptyText?: string;
  /** Botón para crear el primero (ej. <EmptyAction>Crear</EmptyAction>) */
  emptyAction?: ReactNode;
  /** Mientras carga muestra filas skeleton del mismo alto que las reales */
  loading?: boolean;
  /** Cantidad de filas skeleton (default 5) */
  loadingRows?: number;
  /** Filas por página (default 20) */
  pageSize?: number;
  /** Opciones del selector "Filas por página" */
  pageSizeOptions?: number[];
}

/*
 ┌───────────────────────────────────────────────────────────────┐
 │ [🔍 Buscar…                          ] [🔍] [Filtros] │ [+ Nuevo] │
 └───────────────────────────────────────────────────────────────┘
 ┌──────────── panel de filtros (al pulsar "Filtros") ───────────┐
 └───────────────────────────────────────────────────────────────┘
 ┌──────────┬──────────┬──────────┬──────────┐
 │ Col 1    │ Col 2    │ Col 3    │ Acciones │
 └──────────┴──────────┴──────────┴──────────┘
*/
export function DataTablePage<T>({
  rows,
  columns,
  getRowId,
  searchText,
  searchPlaceholder = "Buscar…",
  filters = [],
  toolbarActions,
  emptyTitle = "Aún no hay registros",
  emptyText = "Cuando agregues el primero aparecerá aquí.",
  emptyAction,
  loading = false,
  loadingRows = 5,
  pageSize: initialPageSize = 20,
  pageSizeOptions = [10, 20, 50, 100],
}: DataTablePageProps<T>) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});

  const hasFilters = Object.values(values).some((v) => v !== "");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      for (const f of filters) {
        const v = values[f.key] ?? "";
        if (v && !f.match(r, v)) return false;
      }
      if (!q || !searchText) return true;
      return searchText(r).toLowerCase().includes(q);
    });
  }, [rows, filters, values, query, searchText]);

  // ===== PAGINACIÓN =====
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  // Al buscar, filtrar o cambiar tamaño → vuelve a la página 1
  useEffect(() => setPage(1), [query, values, pageSize]);
  // Si se borran filas y la página queda vacía, retrocede
  useEffect(() => setPage((p) => Math.min(p, totalPages)), [totalPages]);
  const pageRows = visible.slice((page - 1) * pageSize, page * pageSize);
  const from = visible.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, visible.length);

  const btn =
    "flex h-11 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800";

  return (
    <div className="space-y-4">
      {/* ===== BARRA ===== */}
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
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
            />
          </label>
          <button type="submit" aria-label="Buscar" className="flex h-11 w-12 items-center justify-center rounded-lg bg-red-700 text-white hover:bg-red-600">
            <SearchIcon className="h-5 w-5" />
          </button>
        </form>

        {filters.length > 0 && (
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
        )}

        {toolbarActions && (
          <>
            <div className="hidden h-8 w-px bg-neutral-800 sm:block" />
            {toolbarActions}
          </>
        )}
      </div>

      {/* ===== PANEL DE FILTROS ===== */}
      {filtersOpen && filters.length > 0 && (
        <div className="flex flex-wrap items-end gap-4 rounded-xl border border-neutral-800 bg-neutral-950 p-4">
          {filters.map((f) => (
            <SelectField
              key={f.key}
              className="w-full sm:w-80"
              label={f.label}
              value={values[f.key] ?? ""}
              options={f.options}
              onChange={(v) => setValues((old) => ({ ...old, [f.key]: v }))}
            />
          ))}
          {hasFilters && (
            <button type="button" onClick={() => setValues({})} className="h-11 px-2 text-sm text-neutral-400 hover:text-white">
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* ===== TABLA ===== */}
      <div className="rounded-xl border border-neutral-800">
        <div className="overflow-x-auto rounded-t-xl">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={`px-5 py-4 font-medium ${c.align === "center" ? "text-center" : ""}`}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody aria-busy={loading} className={`divide-y divide-neutral-800 bg-neutral-950 ${loading ? "kst-sk-shimmer" : ""}`}>
            {loading && <SkeletonRows rows={loadingRows} columns={columns.length} />}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={columns.length}>
                  {rows.length === 0 ? (
                    <EmptyState compact kind="first" title={emptyTitle} text={emptyText}>
                      {emptyAction}
                    </EmptyState>
                  ) : (
                    <EmptyState
                      compact
                      kind="search"
                      title={query ? `Sin resultados para “${query}”` : "Ningún registro coincide con los filtros"}
                      text="Revisa la ortografía o prueba con otros filtros."
                    >
                      <EmptyAction
                        onClick={() => {
                          setText("");
                          setQuery("");
                          setValues({});
                        }}
                      >
                        Limpiar búsqueda y filtros
                      </EmptyAction>
                    </EmptyState>
                  )}
                </td>
              </tr>
            )}
            {!loading && pageRows.map((r) => (
              <tr key={getRowId(r)} className="hover:bg-neutral-900/60">
                {columns.map((c) => (
                  <td key={c.key} className={`px-5 py-4 text-neutral-300 ${c.align === "center" ? "text-center" : ""}`}>
                    {c.render(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>

        {/* ===== PAGINACIÓN (fuera del scroll para que el desplegable no se corte) ===== */}
        {!loading && visible.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPage={setPage}
            from={from}
            to={to}
            total={visible.length}
            pageSize={pageSize}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        )}
      </div>
    </div>
  );
}

/** Números a mostrar: 1 … 4 5 6 … 12 */
function pageList(page: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, page - 1, page, page + 1].filter((n) => n >= 1 && n <= total));
  const nums = [...set].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

/*
 Mostrando 21–40 de 57      Filas por página [20 ⌄]     [«][‹] 1 [2] 3 [›][»]
*/
export function Pagination({
  page,
  totalPages,
  onPage,
  from,
  to,
  total,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  onPageSize,
}: {
  page: number;
  totalPages: number;
  onPage: (p: number) => void;
  from: number;
  to: number;
  total: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSize?: (n: number) => void;
}) {
  const nav = "flex h-9 min-w-9 items-center justify-center rounded-lg border border-neutral-800 px-2 text-sm text-neutral-300 transition-colors hover:bg-neutral-800 disabled:pointer-events-none disabled:opacity-30";
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-b-xl border-t border-neutral-800 bg-neutral-950 px-5 py-3 text-sm text-neutral-400">
      <p className="tabular-nums">
        Mostrando <b className="text-neutral-100">{from}–{to}</b> de <b className="text-neutral-100">{total}</b>
      </p>

      <div className="flex flex-wrap items-center gap-4">
        {onPageSize && pageSize && (
          <div className="flex items-center gap-2">
            <span>Filas por página</span>
            <div className="w-24">
              <Select placement="top" ariaLabel="Filas por página" value={String(pageSize)} onChange={(v) => onPageSize(Number(v))} options={pageSizeOptions.map((n) => [String(n), String(n)])} />
            </div>
          </div>
        )}

        <nav aria-label="Paginación" className="flex items-center gap-1.5">
          <Tooltip text="Primera página">
            <button type="button" aria-label="Primera página" disabled={page === 1} onClick={() => onPage(1)} className={nav}>
              <Icon name="chevron-left" size={16} />
              <Icon name="chevron-left" size={16} className="-ml-2.5" />
            </button>
          </Tooltip>
          <Tooltip text="Anterior">
            <button type="button" aria-label="Página anterior" disabled={page === 1} onClick={() => onPage(page - 1)} className={nav}>
              <Icon name="chevron-left" size={16} />
            </button>
          </Tooltip>

          {pageList(page, totalPages).map((n, i) =>
            n === "…" ? (
              <span key={`e${i}`} className="px-1 text-neutral-600">…</span>
            ) : (
              <button
                key={n}
                type="button"
                aria-label={`Página ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onPage(n)}
                className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm tabular-nums transition-colors ${
                  n === page ? "bg-red-700 font-semibold text-white" : "text-neutral-300 hover:bg-neutral-800"
                }`}
              >
                {n}
              </button>
            ),
          )}

          <Tooltip text="Siguiente">
            <button type="button" aria-label="Página siguiente" disabled={page === totalPages} onClick={() => onPage(page + 1)} className={nav}>
              <Icon name="chevron-right" size={16} />
            </button>
          </Tooltip>
          <Tooltip text="Última página">
            <button type="button" aria-label="Última página" disabled={page === totalPages} onClick={() => onPage(totalPages)} className={nav}>
              <Icon name="chevron-right" size={16} />
              <Icon name="chevron-right" size={16} className="-ml-2.5" />
            </button>
          </Tooltip>
        </nav>
      </div>
    </div>
  );
}

/** Botón cuadrado de acción para la columna "Acciones" */
export function ActionButton({
  label,
  onClick,
  danger,
  children,
}: {
  label: string;
  onClick?: () => void;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip text={label}>
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex h-10 w-10 items-center justify-center rounded-lg border border-neutral-800 hover:bg-neutral-800 ${
        danger ? "text-red-500" : "text-neutral-300"
      }`}
    >
      {children}
    </button>
    </Tooltip>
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
