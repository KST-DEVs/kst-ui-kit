import { isValidElement, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { EmptyAction, EmptyState } from "../EmptyState";
import { SkeletonRows } from "../Skeleton";
import { Tooltip } from "../Tooltip";
import { Select, SelectField } from "../Form";
import { Icon } from "../../icons";
import { ContextMenu, DropdownMenu, type MenuItem } from "../Menu";
import { useToastOptional } from "../Toast";

/** Escapa una celda CSV y evita ejecución de fórmulas (= + - @) al abrir en Excel */
export function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export interface DataColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "center";
  /** Si se define, la columna se puede ordenar al hacer clic en el encabezado */
  sortValue?: (row: T) => string | number;
  /** Valor en texto al exportar (si no se pasa, usa sortValue o el contenido textual) */
  exportValue?: (row: T) => string | number;
  /**
   * Cómo se ve en celular (tarjetas): "title" arriba en negrita, "actions" abajo a la derecha,
   * "hidden" no se muestra. Por defecto: la 1.ª columna es el título y "acciones"/"actions" son acciones.
   */
  cardRole?: "title" | "field" | "actions" | "hidden";
}

export interface DataFilter<T> {
  key: string;
  label: string;
  /** [valor, texto]. El primero suele ser "Todos" con valor "" */
  options: [string, string][];
  match: (row: T, value: string) => boolean;
}

export interface DataTableSelection {
  /** IDs seleccionados (controlado por quien usa la tabla) */
  selected: string[];
  onChange: (ids: string[]) => void;
  /** Botones de la barra de acciones masivas (ej. Eliminar) */
  actions?: ReactNode;
  /**
   * Qué abarca "seleccionar todo":
   * - "page" (default): solo las filas visibles de la página actual
   * - "filtered": todas las filas que cumplen búsqueda y filtros
   */
  selectAllScope?: "page" | "filtered";
  /** Texto del contador (default "N seleccionado(s)") */
  label?: (count: number) => string;
}

export interface DataTablePageProps<T> {
  rows: T[];
  columns: DataColumn<T>[];
  getRowId: (row: T) => string;
  /** Activa checkbox por fila, "seleccionar todo" y barra de acciones masivas */
  selection?: DataTableSelection;
  /** Menú contextual (clic derecho o Shift+F10) por fila */
  rowContextMenu?: (row: T) => MenuItem[];
  /** Texto donde busca el buscador */
  searchText?: (row: T) => string;
  searchPlaceholder?: string;
  filters?: DataFilter<T>[];
  /** Botones extra a la derecha de la barra (ej. "+ Nuevo") */
  toolbarActions?: ReactNode;
  /** Nombre base del archivo al exportar (ej. "usuarios") */
  exportFileName?: string;
  /** Muestra el botón Exportar (Excel/PDF). Exporta lo filtrado. */
  canExport?: boolean;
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
  /** En celular (< 768 px) muestra tarjetas en vez de tabla (default true) */
  mobileCards?: boolean;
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
/*
  Buscador con estado propio: escribir no vuelve a pintar la tabla (HU-062).
  Solo avisa al padre al buscar (Enter o botón) o al vaciar el campo.
*/
function SearchBox({
  value,
  placeholder,
  onSearch,
}: {
  /** Búsqueda aplicada (valor inicial del campo; para vaciarlo desde fuera se cambia la key del componente) */
  value: string;
  placeholder: string;
  onSearch: (text: string) => void;
}) {
  const [text, setText] = useState(value);

  return (
    <form
      className="flex min-w-0 flex-1 gap-3 sm:min-w-60"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(text);
      }}
    >
      <label className="flex h-11 flex-1 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-3 focus-within:border-neutral-500">
        <SearchIcon className="h-4 w-4 shrink-0 text-neutral-500" />
        <input
          type="search"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (e.target.value === "") onSearch("");
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
        />
      </label>
      <button type="submit" aria-label="Buscar" className="flex h-11 w-12 items-center justify-center rounded-lg bg-red-700 text-white hover:bg-red-600">
        <SearchIcon className="h-5 w-5" />
      </button>
    </form>
  );
}

export function DataTablePage<T>({
  rows,
  columns,
  getRowId,
  searchText,
  searchPlaceholder = "Buscar…",
  filters = [],
  selection,
  rowContextMenu,
  toolbarActions,
  exportFileName = "tabla",
  canExport = false,
  emptyTitle = "Aún no hay registros",
  emptyText = "Cuando agregues el primero aparecerá aquí.",
  emptyAction,
  loading = false,
  loadingRows = 5,
  pageSize: initialPageSize = 20,
  mobileCards = true,
  pageSizeOptions = [10, 20, 50, 100],
}: DataTablePageProps<T>) {
  const [query, setQuery] = useState("");
  // Cambia al limpiar la búsqueda desde fuera: reinicia el campo del buscador
  const [searchKey, setSearchKey] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const hasFilters = Object.values(values).some((v) => v !== "");
  const toast = useToastOptional();

  const exportColumns = useMemo(() => columns.filter((c) => c.key !== "acciones" && c.key !== "actions"), [columns]);

  const textOf = (node: ReactNode): string => {
    if (node == null || typeof node === "boolean") return "";
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(textOf).join("").trim();
    if (isValidElement<{ children?: ReactNode }>(node)) {
      return textOf(node.props.children);
    }
    return "";
  };

  const cellText = (row: T, col: DataColumn<T>): string => {
    const value = col.exportValue ? col.exportValue(row) : col.sortValue ? col.sortValue(row) : undefined;
    if (value !== undefined && value !== null) return String(value);
    const rendered = col.render(row);
    if (typeof rendered === "string" || typeof rendered === "number") return String(rendered);
    if (typeof rendered === "boolean") return rendered ? "Sí" : "No";
    return textOf(rendered);
  };

  const downloadBlob = (content: string, mime: string, filename: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const escapeCsv = (value: string) => escapeCsvCell(value);

  const exportExcel = () => {
    if (visible.length === 0) {
      toast?.({ type: "info", title: "No hay datos para exportar", text: "Ajusta la búsqueda o los filtros." });
      return;
    }
    const header = exportColumns.map((c) => escapeCsv(c.header)).join(",");
    const lines = visible.map((row) => exportColumns.map((c) => escapeCsv(cellText(row, c))).join(","));
    // BOM para que Excel abra bien acentos en español
    downloadBlob("\uFEFF" + [header, ...lines].join("\n"), "text/csv;charset=utf-8;", `${exportFileName}.csv`);
    toast?.({ type: "success", title: "Exportación lista", text: `Se descargó ${exportFileName}.csv (Excel).` });
  };

  const escapeHtml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const exportPdf = () => {
    if (visible.length === 0) {
      toast?.({ type: "info", title: "No hay datos para exportar", text: "Ajusta la búsqueda o los filtros." });
      return;
    }
    const win = window.open("", "_blank", "width=1000,height=700");
    if (!win) {
      toast?.({ type: "error", title: "No se pudo abrir la exportación", text: "Permite las ventanas emergentes para descargar el PDF." });
      return;
    }
    const thead = `<tr>${exportColumns.map((c) => `<th>${escapeHtml(c.header)}</th>`).join("")}</tr>`;
    const tbody = visible
      .map((row) => `<tr>${exportColumns.map((c) => `<td>${escapeHtml(cellText(row, c))}</td>`).join("")}</tr>`)
      .join("");
    win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"/><title>${escapeHtml(exportFileName)}</title>
      <style>
        body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;color:#111}
        h1{font-size:18px;margin:0 0 4px} p{color:#555;margin:0 0 16px;font-size:13px}
        table{width:100%;border-collapse:collapse;font-size:12px}
        th,td{border:1px solid #ddd;padding:8px;text-align:left;vertical-align:top}
        th{background:#f5f5f5}
      </style></head><body>
      <h1>${escapeHtml(exportFileName)}</h1>
      <p>Exportado el ${new Date().toLocaleString("es-PE")} · ${visible.length} registro(s)</p>
      <table><thead>${thead}</thead><tbody>${tbody}</tbody></table>
      <script>window.onload=()=>{window.print();};</script>
    </body></html>`);
    win.document.close();
    toast?.({ type: "success", title: "Exportación lista", text: "Se abrió la vista para guardar en PDF." });
  };

  // oxlint-disable-next-line react-hooks-js/preserve-manual-memoization
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = rows.filter((r) => {
      for (const f of filters) {
        const v = values[f.key] ?? "";
        if (v && !f.match(r, v)) return false;
      }
      if (!q || !searchText) return true;
      return searchText(r).toLowerCase().includes(q);
    });

    const col = sortKey ? columns.find((c) => c.key === sortKey) : undefined;
    if (!col?.sortValue) return filtered;
    const get = col.sortValue;
    // HU-062: un solo Collator y la clave de cada fila calculada una vez (localeCompare en cada comparación es lento en Firefox)
    const collator = new Intl.Collator("es", { numeric: true, sensitivity: "base" });
    return filtered
      .map((r) => ({ r, k: get(r) }))
      .sort((a, b) => {
        const cmp =
          typeof a.k === "number" && typeof b.k === "number" ? a.k - b.k : collator.compare(String(a.k), String(b.k));
        return sortDir === "asc" ? cmp : -cmp;
      })
      .map((x) => x.r);
  }, [rows, filters, values, query, searchText, sortKey, sortDir, columns]);

  // ===== PAGINACIÓN =====
  const [rawPage, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const totalPages = Math.max(1, Math.ceil(visible.length / pageSize));
  // Al buscar, filtrar, ordenar o cambiar tamaño → vuelve a la página 1
  const resetKey = `${query}\0${JSON.stringify(values)}\0${pageSize}\0${sortKey ?? ""}\0${sortDir}`;
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (lastResetKey !== resetKey) {
    setLastResetKey(resetKey);
    setPage(1);
  }
  // Si se borran filas y la página queda vacía, retrocede (derivado, sin effect)
  const page = Math.min(rawPage, totalPages);
  const pageRows = visible.slice((page - 1) * pageSize, page * pageSize);
  const from = visible.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, visible.length);

  // ===== SELECCIÓN MÚLTIPLE =====
  const selected = selection?.selected ?? [];
  const selectedSet = new Set(selected);
  const targetRows = selection?.selectAllScope === "filtered" ? visible : pageRows;
  const targetIds = targetRows.map((r) => getRowId(r));
  const allTargetSelected = targetIds.length > 0 && targetIds.every((id) => selectedSet.has(id));
  const someTargetSelected = targetIds.some((id) => selectedSet.has(id));
  const columnCount = columns.length + (selection ? 1 : 0);

  const toggleRow = (id: string, checked: boolean) => {
    if (!selection) return;
    const next = checked ? [...selected.filter((x) => x !== id), id] : selected.filter((x) => x !== id);
    selection.onChange(next);
  };

  const toggleAll = (checked: boolean) => {
    if (!selection) return;
    if (checked) {
      const merged = new Set(selected);
      targetIds.forEach((id) => merged.add(id));
      selection.onChange([...merged]);
    } else {
      const target = new Set(targetIds);
      selection.onChange(selected.filter((id) => !target.has(id)));
    }
  };

  const selectionLabel =
    selection?.label?.(selected.length) ??
    `${selected.length} seleccionado${selected.length === 1 ? "" : "s"}`;

  const btn =
    "flex h-11 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800";

  // Estado vacío (tabla y tarjetas)
  const emptyContent =
    rows.length === 0 ? (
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
            setQuery("");
            setSearchKey((k) => k + 1);
            setValues({});
          }}
        >
          Limpiar búsqueda y filtros
        </EmptyAction>
      </EmptyState>
    );

  // Celular: función de cada columna en la tarjeta
  const roleOf = (c: DataColumn<T>, i: number) =>
    c.cardRole ?? (["acciones", "actions"].includes(c.key) ? "actions" : i === 0 ? "title" : "field");
  const sortableCols = columns.filter((c) => c.sortValue);

  return (
    <div className="space-y-4">
      {/* ===== BARRA ===== */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-800 bg-neutral-950 p-3">
        <SearchBox key={searchKey} value={query} placeholder={searchPlaceholder} onSearch={setQuery} />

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

        {canExport && (
          <DropdownMenu
            align="end"
            label="Exportar"
            tooltip="Exportar"
            width={210}
            trigger={
              <>
                <Icon name="download" size={18} />
                <span>Exportar</span>
                <Icon name="chevron-down" size={14} className="kst-chev ml-1 text-neutral-500 transition-transform" />
              </>
            }
            triggerClassName="flex h-11 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800 [&[aria-expanded=true]_.kst-chev]:rotate-180"
            items={[
              { id: "excel", label: "Exportar a Excel", icon: <Icon name="file" size={16} />, hint: ".csv", onSelect: exportExcel },
              { id: "pdf", label: "Exportar a PDF", icon: <Icon name="print" size={16} />, onSelect: exportPdf },
            ]}
          />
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

      {/* ===== ACCIONES MASIVAS ===== */}
      {selection && selected.length > 0 && (
        <div
          role="region"
          aria-label="Acciones masivas"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-900/60 bg-red-950/30 px-4 py-3"
        >
          <span className="text-sm font-semibold text-red-200">{selectionLabel}</span>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {selection.actions}
            <button
              type="button"
              onClick={() => selection.onChange([])}
              className="h-10 rounded-lg px-3 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white"
            >
              Quitar selección
            </button>
          </div>
        </div>
      )}

      {/* ===== TABLA ===== */}
      <div className="rounded-xl border border-neutral-800">
        {/* ===== CELULAR: TARJETAS =====
            ┌──────────────────────────────┐
            │ Ordenar por [Nombre ⌄]  [↑]  │
            ├──────────────────────────────┤
            │ Registro de prueba 01        │ ← título
            │ Fecha            01/12/2026  │
            │ Estado               Activo  │
            │                 [👁][✎][🗑]  │ ← acciones
            └──────────────────────────────┘ */}
        {mobileCards && (
          <div className="rounded-t-xl md:hidden">
            {sortableCols.length > 0 && (
              <div className="flex items-center gap-2 rounded-t-xl border-b border-neutral-800 bg-neutral-900 px-4 py-3">
                <span className="shrink-0 text-sm text-neutral-400">Ordenar por</span>
                <div className="min-w-0 flex-1">
                  <Select
                    ariaLabel="Ordenar por"
                    placeholder="Sin orden"
                    value={sortKey ?? ""}
                    options={sortableCols.map((c) => [c.key, c.header] as [string, string])}
                    onChange={(v) => {
                      setSortKey(v || null);
                      setSortDir("asc");
                    }}
                  />
                </div>
                <Tooltip text={sortDir === "asc" ? "Ascendente" : "Descendente"}>
                  <button
                    type="button"
                    aria-label={sortDir === "asc" ? "Orden ascendente" : "Orden descendente"}
                    disabled={!sortKey}
                    onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-300 hover:bg-neutral-800 disabled:opacity-40"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 transition-transform ${sortDir === "desc" ? "rotate-180" : ""}`} aria-hidden="true">
                      <path d="M12 19V5M6 11l6-6 6 6" />
                    </svg>
                  </button>
                </Tooltip>
              </div>
            )}
            {selection && (
              <div className="flex items-center gap-3 border-b border-neutral-800 bg-neutral-950 px-4 py-3">
                <SelectionCheckbox
                  checked={allTargetSelected}
                  indeterminate={!allTargetSelected && someTargetSelected}
                  onChange={toggleAll}
                  label={
                    selection.selectAllScope === "filtered"
                      ? "Seleccionar todos los resultados filtrados"
                      : "Seleccionar todos los registros de esta página"
                  }
                />
                <span className="text-sm text-neutral-400">
                  {selected.length > 0 ? selectionLabel : "Seleccionar todos"}
                </span>
              </div>
            )}
            <ul aria-busy={loading} className={`divide-y divide-neutral-800 bg-neutral-950 ${sortableCols.length ? "" : "rounded-t-xl"} ${loading ? "kst-sk-shimmer" : ""}`}>
              {loading &&
                Array.from({ length: loadingRows }, (_, i) => (
                  <li key={i} className="space-y-3 px-4 py-4" aria-hidden="true">
                    <div className="kst-sk h-4 w-2/3 rounded" />
                    <div className="kst-sk h-3 w-full rounded" />
                    <div className="kst-sk h-3 w-1/2 rounded" />
                  </li>
                ))}
              {!loading && visible.length === 0 && <li>{emptyContent}</li>}
              {!loading &&
                pageRows.map((r) => {
                  const cols = columns.map((c, i) => ({ c, role: roleOf(c, i) }));
                  const acciones = cols.filter((x) => x.role === "actions");
                  const id = getRowId(r);
                  return (
                    <li
                      key={id}
                      className={`space-y-2 px-4 py-4 text-sm ${selectedSet.has(id) ? "bg-red-950/20" : ""}`}
                    >
                      <div className="flex items-start gap-3">
                        {selection && (
                          <span className="pt-0.5">
                            <SelectionCheckbox
                              checked={selectedSet.has(id)}
                              onChange={(checked) => toggleRow(id, checked)}
                              label={`Seleccionar registro ${id}`}
                            />
                          </span>
                        )}
                        <div className="min-w-0 flex-1 space-y-2">
                          {cols
                            .filter((x) => x.role === "title")
                            .map(({ c }) => (
                              <div key={c.key} className="text-base text-neutral-100">
                                {c.render(r)}
                              </div>
                            ))}
                        </div>
                      </div>
                      {cols
                        .filter((x) => x.role === "field")
                        .map(({ c }) => (
                          <div key={c.key} className="flex items-center justify-between gap-4">
                            <span className="shrink-0 text-neutral-500">{c.header}</span>
                            <span className="min-w-0 text-right text-neutral-300">{c.render(r)}</span>
                          </div>
                        ))}
                      {acciones.length > 0 && (
                        <div className="flex justify-end pt-1">
                          {acciones.map(({ c }) => (
                            <div key={c.key}>{c.render(r)}</div>
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
            </ul>
          </div>
        )}

        {/* ===== TABLA (escritorio; en celular solo si mobileCards = false, con scroll) ===== */}
        <div className={`overflow-x-auto rounded-t-xl ${mobileCards ? "hidden md:block" : ""}`}>
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-neutral-900 text-neutral-400">
            <tr>
              {selection && (
                <th className="w-12 px-4 py-4">
                  <SelectionCheckbox
                    checked={allTargetSelected}
                    indeterminate={!allTargetSelected && someTargetSelected}
                    onChange={toggleAll}
                    label={
                      selection.selectAllScope === "filtered"
                        ? "Seleccionar todos los resultados filtrados"
                        : "Seleccionar todos los registros de esta página"
                    }
                  />
                </th>
              )}
              {columns.map((c) => {
                const sortable = !!c.sortValue;
                const active = sortKey === c.key;
                const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : sortable ? "none" : undefined;
                return (
                  <th key={c.key} aria-sort={ariaSort} className={`px-5 py-4 font-medium ${c.align === "center" ? "text-center" : ""}`}>
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (active) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                          else {
                            setSortKey(c.key);
                            setSortDir("asc");
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 hover:text-white ${active ? "text-neutral-100" : ""}`}
                      >
                        <span>{c.header}</span>
                        <span className="inline-flex flex-col leading-none" aria-hidden="true">
                          <svg viewBox="0 0 10 10" className={`h-2 w-2 ${active && sortDir === "asc" ? "text-red-400" : "text-neutral-600"}`} fill="currentColor">
                            <path d="M5 1l3 4H2z" />
                          </svg>
                          <svg viewBox="0 0 10 10" className={`-mt-0.5 h-2 w-2 ${active && sortDir === "desc" ? "text-red-400" : "text-neutral-600"}`} fill="currentColor">
                            <path d="M5 9 2 5h6z" />
                          </svg>
                        </span>
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody aria-busy={loading} className={`divide-y divide-neutral-800 bg-neutral-950 ${loading ? "kst-sk-shimmer" : ""}`}>
            {loading && <SkeletonRows rows={loadingRows} columns={columnCount} />}
            {!loading && visible.length === 0 && (
              <tr>
                <td colSpan={columnCount}>{emptyContent}</td>
              </tr>
            )}
            {!loading &&
              pageRows.map((r) => {
                const id = getRowId(r);
                const row = (
                  <tr
                    key={id}
                    tabIndex={rowContextMenu ? 0 : undefined}
                    className={`hover:bg-neutral-900/60 focus:bg-neutral-900/60 focus:outline-none ${
                      selectedSet.has(id) ? "bg-red-950/20" : ""
                    }`}
                  >
                    {selection && (
                      <td className="w-12 px-4 py-4">
                        <SelectionCheckbox
                          checked={selectedSet.has(id)}
                          onChange={(checked) => toggleRow(id, checked)}
                          label={`Seleccionar registro ${id}`}
                        />
                      </td>
                    )}
                    {columns.map((c) => (
                      <td key={c.key} className={`px-5 py-4 text-neutral-300 ${c.align === "center" ? "text-center" : ""}`}>
                        {c.render(r)}
                      </td>
                    ))}
                  </tr>
                );

                return rowContextMenu ? (
                  <ContextMenu key={id} items={rowContextMenu(r)} label={`Acciones del registro ${id}`}>
                    {row}
                  </ContextMenu>
                ) : (
                  row
                );
              })}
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

/** Checkbox de selección con estado "a medias" (indeterminado) */
function SelectionCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      aria-label={label}
      className="h-4 w-4 cursor-pointer accent-red-600"
    />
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
