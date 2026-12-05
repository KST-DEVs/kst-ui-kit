import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppLayout } from "./AppLayout";
import { NotificationsPage } from "../NotificationsPage";
import { ActionButton, DataTablePage } from "../DataTablePage";
import { SplashScreen } from "../SplashScreen";
import { useStoredState } from "../../hooks";
import { EmptyAction } from "../EmptyState";
import { ConfirmDialog, Modal, ModalButton } from "../Modal";
import { SelectField, TextField } from "../Form";
import { StatusBadge } from "../Badge";
import { ToastProvider, useToast } from "../Toast";
import { LoginPage } from "../LoginPage";
import { PortalPage } from "../PortalPage";
import { kstPortal } from "../PortalPage/PortalPage.demo";
import type { AppAction, AppModule } from "./SidebarNav";
import { useDismiss } from "./useDismiss";
import kstLogo from "../../assets/kst-logo.svg";
import kstLogo40 from "../../assets/kst-logo-40.svg";
import googleLogo from "../../assets/google.svg";
import pkg from "../../../package.json";
import { playSound, setSoundsEnabled } from "../../sounds";

/* Íconos de ejemplo (trazo simple) */
const Icon = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    {d}
  </svg>
);
const icons = {
  shield: <Icon d={<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />} />,
  gear: <Icon d={<><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>} />,
  star: <Icon d={<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />} />,
  home: <Icon d={<><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>} />,
  list: <Icon d={<><path d="m3 6 1.5 1.5L7 5" /><path d="m3 12 1.5 1.5L7 11" /><path d="m3 18 1.5 1.5L7 17" /><path d="M10 6h11M10 12h11M10 18h11" /></>} />,
};

const modules: AppModule[] = [
  {
    id: "general",
    label: "General",
    icon: icons.home,
    screens: [
      { id: "inicio", label: "Inicio" },
      { id: "notificaciones", label: "Notificaciones" },
    ],
  },
  {
    id: "ejemplo",
    label: "Ejemplo",
    icon: icons.star,
    screens: [
      {
        id: "pruebas",
        label: "Pruebas",
        actions: [
          { id: "exportar", label: "Exportar" },
          { id: "imprimir", label: "Imprimir" },
          { id: "aprobar", label: "Aprobar" },
        ],
      },
    ],
  },
  {
    id: "seguridad",
    label: "Seguridad",
    icon: icons.shield,
    screens: [
      {
        id: "usuarios",
        label: "Usuarios",
        actions: [
          { id: "cambiar-pass", label: "Cambiar contraseñas" },
          { id: "auditoria", label: "Ver auditoría" },
        ],
      },
      { id: "roles", label: "Roles y permisos" },
    ],
  },
  // Módulos sin submódulos
  { id: "reportes", label: "Reportes", icon: icons.list, actions: [{ id: "exportar", label: "Exportar" }] },
  { id: "configuracion", label: "Configuración", icon: icons.gear },
];

type Item = { id: string; nombre: string; fecha: string; estado: "Activo" | "Inactivo" };

// 57 registros de ejemplo para ver la paginación (20 por página → 3 páginas)
const ejemploItems: Item[] = Array.from({ length: 57 }, (_, i) => {
  const d = new Date(2026, 11, 1 - i * 2);
  return {
    id: String(i + 1),
    nombre: `Registro de prueba ${String(i + 1).padStart(2, "0")}`,
    fecha: d.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" }),
    estado: i % 4 === 1 ? "Inactivo" : "Activo",
  };
});

/* "eliminado": borrado lógico. Al usuario se le dice "Eliminar", internamente solo se desactiva. */
type Usuario = { id: string; nombre: string; correo: string; rol: "Administrador" | "Vendedor" | "Almacén"; estado: "Activo" | "Bloqueado"; eliminado?: boolean };

const ejemploUsuarios: Usuario[] = [
  { id: "u1", nombre: "Administrador", correo: "admin@ejemplo.com", rol: "Administrador", estado: "Activo" },
  { id: "u2", nombre: "Carla Ruiz", correo: "carla@ejemplo.com", rol: "Vendedor", estado: "Activo" },
  { id: "u3", nombre: "Luis Torres", correo: "luis@ejemplo.com", rol: "Almacén", estado: "Bloqueado" },
];

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    {d}
  </svg>
);

/* ================= ROLES Y PERMISOS ================= */
type Accion = "ver" | "crear" | "editar" | "eliminar";
const ACCIONES: [Accion, string][] = [["ver", "Ver"], ["crear", "Crear"], ["editar", "Editar"], ["eliminar", "Eliminar"]];
/** Por fila: ver/crear/editar/eliminar + especiales con prefijo "x:" (ej. "x:exportar") */
type Fila = Record<string, boolean>;
type Permisos = Record<string, Fila>;

const ROLES: { id: Usuario["rol"]; desc: string }[] = [
  { id: "Administrador", desc: "Acceso total al sistema" },
  { id: "Vendedor", desc: "Ventas, clientes y reportes" },
  { id: "Almacén", desc: "Inventario, lotes y despachos" },
];

/** Filas de permisos: cada submódulo es una fila; un módulo sin submódulos es su propia fila */
const permKeys = (m: AppModule) => (m.screens?.length ? m.screens.map((sc) => sc.id) : [m.id]);
const allKeys = () => modules.flatMap(permKeys);

/** Acciones especiales declaradas en el menú para una fila */
const extrasOf = (key: string): AppAction[] => {
  for (const m of modules) {
    if (!m.screens?.length && m.id === key) return m.actions ?? [];
    const sc = m.screens?.find((x) => x.id === key);
    if (sc) return sc.actions ?? [];
  }
  return [];
};
const idsOf = (key: string) => [...ACCIONES.map(([a]) => a as string), ...extrasOf(key).map((x) => `x:${x.id}`)];
const todoFor = (key: string, v: boolean): Fila => Object.fromEntries(idsOf(key).map((id) => [id, v]));

const permisosIniciales = (): Record<string, Permisos> => {
  // Las especiales empiezan DESMARCADAS para todos (menos el Administrador)
  const base = (f: (key: string) => Fila): Permisos => Object.fromEntries(allKeys().map((k) => [k, { ...todoFor(k, false), ...f(k) }]));
  const soloVer: Fila = { ver: true };
  const nada: Fila = {};
  return {
    Administrador: base((k) => todoFor(k, true)),
    Vendedor: base((k) =>
      ["inicio", "notificaciones"].includes(k)
        ? soloVer
        : k === "reportes"
          ? ({ ver: true, "x:exportar": true } as Fila)
          : k === "pruebas"
            ? ({ ver: true, crear: true, editar: true } as Fila)
            : nada,
    ),
    "Almacén": base((k) => (["inicio", "notificaciones"].includes(k) ? soloVer : nada)),
  };
};

/** Checkbox con estado "a medias" (cuando solo algunos submódulos lo tienen) */
function Check({ checked, mixed, disabled, label, onChange }: { checked: boolean; mixed?: boolean; disabled?: boolean; label: string; onChange: (v: boolean) => void }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      aria-checked={mixed ? "mixed" : checked}
      ref={(el) => {
        if (el) el.indeterminate = !!mixed;
      }}
      checked={checked}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
      className="h-4 w-4 cursor-pointer accent-red-600 disabled:cursor-not-allowed disabled:opacity-60"
    />
  );
}

/** Módulo con submódulos: solo muestra el total (ej. 1/5) */
function ResumenEspeciales({ on, total }: { on: number; total: number }) {
  if (!total) return <span className="text-neutral-700">—</span>;
  return <span className={`text-xs tabular-nums ${on ? "text-red-400" : "text-neutral-500"}`}>{on}/{total}</span>;
}

/*
  Celda "Especiales":   [ 1/3 ⌄ ]
                        ┌────────────────────┐
                        │ PRUEBAS            │
                        │ ☑ Exportar         │
                        │ ☐ Imprimir         │
                        │ ☐ Aprobar          │
                        │ ────────────────── │
                        │ Marcar todas       │
                        └────────────────────┘
*/
function EspecialesMenu({
  label,
  acciones,
  fila,
  disabled,
  onChange,
}: {
  label: string;
  acciones: AppAction[];
  fila: Fila;
  disabled?: boolean;
  onChange: (id: string, v: boolean) => void;
}) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setPos(null), []);
  useDismiss(ref, !!pos, close);

  if (!acciones.length) return <span className="text-neutral-700">—</span>;
  const on = acciones.filter((a) => fila[`x:${a.id}`]).length;
  const todas = on === acciones.length;

  return (
    <div ref={ref} className="inline-block">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={!!pos}
        onClick={(e) => {
          if (pos) return setPos(null);
          const r = e.currentTarget.getBoundingClientRect();
          setPos({ top: r.bottom + 6, left: r.left + r.width / 2 });
        }}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold tabular-nums transition-colors ${
          pos ? "border-red-700" : on ? "border-red-900 bg-red-950/40 text-red-300" : "border-neutral-800 text-neutral-400 hover:border-neutral-700"
        }`}
      >
        {on}/{acciones.length}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={`h-3.5 w-3.5 transition-transform ${pos ? "rotate-180" : ""}`} aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {pos && (
        <div
          role="dialog"
          aria-label={`Acciones especiales de ${label}`}
          style={{ top: pos.top, left: pos.left }}
          className="fixed z-50 w-60 -translate-x-1/2 animate-[kst-fade_0.12s_ease-out] rounded-xl border border-neutral-800 bg-neutral-950 p-2 text-left shadow-2xl shadow-black"
        >
          <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">{label}</p>
          {acciones.map((a) => (
            <label key={a.id} className={`flex items-center gap-3 rounded-lg px-2 py-2 text-sm ${disabled ? "cursor-not-allowed text-neutral-400" : "cursor-pointer text-neutral-200 hover:bg-neutral-900"}`}>
              <Check label={a.label} checked={!!fila[`x:${a.id}`]} disabled={disabled} onChange={(v) => onChange(a.id, v)} />
              {a.label}
            </label>
          ))}
          {!disabled && acciones.length > 1 && (
            <>
              <div className="mx-2 my-1.5 border-t border-neutral-800" />
              <button
                type="button"
                onClick={() => acciones.forEach((a) => onChange(a.id, !todas))}
                className="w-full rounded-lg px-2 py-2 text-left text-sm text-red-400 hover:bg-red-950/40"
              >
                {todas ? "Quitar todas" : "Marcar todas"}
              </button>
            </>
          )}
          {disabled && <p className="px-2 pb-1 pt-2 text-xs text-neutral-500">El Administrador siempre las tiene.</p>}
        </div>
      )}
    </div>
  );
}

/*
 ┌──────────────────────┐  ┌──────────────────────────────────────────────────┐
 │ Roles     [+ Nuevo]  │  │ Vendedor · Ventas, clientes y reportes            │
 │ ▌Administrador (1)   │  │                  Ver  Crear  Editar  Eliminar Todo│
 │  Vendedor      (1) ◀ │  │ ⌂ General         ☑    ☐      ☐       ☐       ☐   │
 │  Almacén       (1)   │  │ ☆ Ejemplo         ☑    ☑      ☑       ☐       ☐   │
 └──────────────────────┘  │ 🛡 Seguridad       ☐    ☐      ☐       ☐       ☐   │
                           │                     [Descartar] [Guardar cambios] │
                           └──────────────────────────────────────────────────┘
*/
function RolesPage({ usuarios }: { usuarios: Usuario[] }) {
  const toast = useToast();
  const [guardado, setGuardado] = useState(permisosIniciales);
  const [permisos, setPermisos] = useState(permisosIniciales);
  const [rol, setRol] = useState<Usuario["rol"]>("Vendedor");

  const esAdmin = rol === "Administrador";
  const p = permisos[rol];
  const sucio = JSON.stringify(p) !== JSON.stringify(guardado[rol]);

  const [cerrados, setCerrados] = useState<Record<string, boolean>>({});

  // Aplica un cambio a una o varias filas (submódulos). acc: "ver" | "crear" | … | "x:exportar" | "todo"
  const set = (keys: string[], acc: string, v: boolean) =>
    setPermisos((all) => {
      const r = { ...all[rol] };
      for (const k of keys) {
        if (acc === "todo") {
          r[k] = todoFor(k, v);
          continue;
        }
        if (!idsOf(k).includes(acc)) continue;
        const fila = { ...r[k], [acc]: v };
        // Sin "Ver" no tiene sentido nada más; y cualquier otra acción (incluidas especiales) exige "Ver"
        if (acc === "ver" && !v) Object.assign(fila, todoFor(k, false));
        if (acc !== "ver" && v) fila.ver = true;
        r[k] = fila;
      }
      return { ...all, [rol]: r };
    });

  /** Estado de un grupo de filas para una acción: todas / ninguna / algunas */
  const estado = (keys: string[], acc: string) => {
    const vals = keys.map((k) => (acc === "todo" ? idsOf(k).every((id) => p[k][id]) : !!p[k][acc]));
    const all = vals.every(Boolean);
    return { checked: all, mixed: !all && vals.some(Boolean) };
  };

  /** Contador de especiales marcadas en varias filas */
  const cuenta = (keys: string[]) => {
    let on = 0;
    let total = 0;
    for (const k of keys)
      for (const x of extrasOf(k)) {
        total++;
        if (p[k][`x:${x.id}`]) on++;
      }
    return { on, total };
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      {/* LISTA DE ROLES */}
      <aside className="h-fit rounded-xl border border-neutral-800 bg-neutral-950 p-3">
        <div className="mb-2 flex items-center justify-between px-2 py-1">
          <p className="font-semibold">Roles</p>
          <button type="button" className="h-8 rounded-lg bg-red-700 px-3 text-xs font-semibold text-white hover:bg-red-600">
            + Nuevo rol
          </button>
        </div>
        {ROLES.map((r) => {
          const n = usuarios.filter((u) => u.rol === r.id).length;
          const activo = r.id === rol;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => setRol(r.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-colors ${
                activo ? "bg-red-950/50" : "hover:bg-neutral-900"
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className={`block font-medium ${activo ? "text-red-400" : "text-neutral-100"}`}>{r.id}</span>
                <span className="block truncate text-xs text-neutral-500">{r.desc}</span>
              </span>
              <span className="text-xs text-neutral-500">
                {n} {n === 1 ? "usuario" : "usuarios"}
              </span>
            </button>
          );
        })}
      </aside>

      {/* MATRIZ DE PERMISOS */}
      <section className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
        <header className="border-b border-neutral-800 px-5 py-4">
          <p className="text-lg font-semibold">{rol}</p>
          <p className="text-sm text-neutral-500">{ROLES.find((r) => r.id === rol)?.desc}</p>
        </header>

        {esAdmin && (
          <p className="flex items-center gap-2 border-b border-neutral-800 bg-neutral-900 px-5 py-2.5 text-xs text-neutral-400">
            {svg(<><path d="M6 11h12v9H6z" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>)}
            El Administrador siempre tiene acceso total. Sus permisos no se pueden cambiar.
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-neutral-900 text-neutral-400">
              <tr>
                <th className="px-5 py-3 text-left font-medium">Módulo</th>
                {ACCIONES.map(([, l]) => (
                  <th key={l} className="px-3 py-3 text-center font-medium">{l}</th>
                ))}
                <th className="px-3 py-3 text-center font-medium">Especiales</th>
                <th className="px-3 py-3 text-center font-medium">Todo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {modules.map((m) => {
                const keys = permKeys(m);
                const conSubs = !!m.screens?.length;
                const abierto = !cerrados[m.id];
                return (
                  <Fragment key={m.id}>
                    {/* FILA DEL MÓDULO: si tiene submódulos, sus checks marcan a todos (y muestran "a medias") */}
                    <tr className={conSubs ? "bg-neutral-900/60" : "hover:bg-neutral-900/50"}>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          disabled={!conSubs}
                          onClick={() => setCerrados((c) => ({ ...c, [m.id]: abierto }))}
                          className="flex items-center gap-3 font-medium text-neutral-100 disabled:cursor-default"
                        >
                          <span className="text-red-500">{m.icon}</span>
                          {m.label}
                          {conSubs && (
                            <span className={`text-neutral-500 transition-transform ${abierto ? "rotate-90" : ""}`}>
                              {svg(<path d="m9 6 6 6-6 6" />)}
                            </span>
                          )}
                          {conSubs && <span className="text-xs font-normal text-neutral-500">{keys.length}</span>}
                        </button>
                      </td>
                      {ACCIONES.map(([a, l]) => {
                        const e = estado(keys, a);
                        return (
                          <td key={a} className="px-3 py-3 text-center">
                            <Check label={`${l} en ${m.label}`} checked={e.checked} mixed={e.mixed} disabled={esAdmin} onChange={(v) => set(keys, a, v)} />
                          </td>
                        );
                      })}
                      <td className="px-3 py-3 text-center">
                        {conSubs ? (
                          <ResumenEspeciales {...cuenta(keys)} />
                        ) : (
                          <EspecialesMenu
                            label={m.label}
                            acciones={extrasOf(m.id)}
                            fila={p[m.id]}
                            disabled={esAdmin}
                            onChange={(id, v) => set([m.id], `x:${id}`, v)}
                          />
                        )}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <Check label={`Todo en ${m.label}`} {...estado(keys, "todo")} disabled={esAdmin} onChange={(v) => set(keys, "todo", v)} />
                      </td>
                    </tr>

                    {/* FILAS DE SUBMÓDULOS */}
                    {conSubs &&
                      abierto &&
                      m.screens!.map((sc) => (
                        <Fragment key={sc.id}>
                        <tr className="hover:bg-neutral-900/50">
                          <td className="py-2.5 pl-14 pr-5 text-neutral-300">{sc.label}</td>
                          {ACCIONES.map(([a, l]) => {
                            const e = estado([sc.id], a);
                            return (
                              <td key={a} className="px-3 py-2.5 text-center">
                                <Check label={`${l} en ${sc.label}`} checked={e.checked} disabled={esAdmin} onChange={(v) => set([sc.id], a, v)} />
                              </td>
                            );
                          })}
                          <td className="px-3 py-2.5 text-center">
                            <EspecialesMenu
                              label={sc.label}
                              acciones={extrasOf(sc.id)}
                              fila={p[sc.id]}
                              disabled={esAdmin}
                              onChange={(id, v) => set([sc.id], `x:${id}`, v)}
                            />
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <Check label={`Todo en ${sc.label}`} checked={estado([sc.id], "todo").checked} disabled={esAdmin} onChange={(v) => set([sc.id], "todo", v)} />
                          </td>
                        </tr>
                        </Fragment>
                      ))}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>

        {!esAdmin && (
          <footer className="flex items-center justify-end gap-3 border-t border-neutral-800 px-5 py-4">
            {sucio && <span className="mr-auto text-xs text-amber-400">Hay cambios sin guardar</span>}
            <button
              type="button"
              disabled={!sucio}
              onClick={() => setPermisos((all) => ({ ...all, [rol]: guardado[rol] }))}
              className="h-10 rounded-lg border border-neutral-700 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-900 disabled:opacity-40"
            >
              Descartar
            </button>
            <button
              type="button"
              disabled={!sucio}
              onClick={() => {
                setGuardado((g) => ({ ...g, [rol]: permisos[rol] }));
                toast({ type: "success", title: "Permisos guardados", text: rol });
              }}
              className="h-10 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-40"
            >
              Guardar cambios
            </button>
          </footer>
        )}
      </section>
    </div>
  );
}

const meta: Meta<typeof AppLayout> = {
  title: "Plantillas/AppLayout",
  component: AppLayout,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof AppLayout>;

/** flow=true: Splash → Portal → Login → App. flow=false: entra directo a la app */
function Demo({ defaultSidebarOpen = true, flow = false, remember = true }: { defaultSidebarOpen?: boolean; flow?: boolean; remember?: boolean }) {
  // Recuerda en qué módulo/submódulo te quedaste (en un proyecto real esto lo hace la URL)
  const [moduleId, setModuleId] = useStoredState(remember ? "kst-demo-modulo" : null, "general");
  const [screenId, setScreenId] = useStoredState(remember ? "kst-demo-pantalla" : null, "inicio");
  const [sounds, setSounds] = useState(true);
  const [muted, setMuted] = useState(false);
  const [items, setItems] = useState(ejemploItems);
  const [usuarios, setUsuarios] = useState(ejemploUsuarios);
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  // Emergentes de usuario
  const [editUser, setEditUser] = useState<Usuario | null>(null);
  const [passUser, setPassUser] = useState<Usuario | null>(null);
  const [pass, setPass] = useState({ actual: "", nueva: "", confirmar: "", tried: false });
  const editErrors = {
    nombre: editUser && !editUser.nombre.trim() ? "Escribe el nombre" : undefined,
    correo: editUser && !/^\S+@\S+\.\S+$/.test(editUser.correo) ? "Correo no válido" : undefined,
  };
  // Sesión de la demo: el administrador (u1).
  // Admin cambiando la contraseña de OTRO usuario → no pide la actual (es un reseteo).
  // Cualquiera cambiando la SUYA → sí pide la actual.
  const sesion = { id: "u1", rol: "Administrador" as Usuario["rol"] };
  const pideActual = !!passUser && (sesion.rol !== "Administrador" || passUser.id === sesion.id);
  const passErrors = {
    actual: pideActual && pass.tried && !pass.actual ? "Escribe la contraseña actual" : undefined,
    nueva:
      pass.tried && pass.nueva.length < 8
        ? "Mínimo 8 caracteres"
        : pideActual && pass.tried && pass.nueva === pass.actual
          ? "Debe ser distinta a la actual"
          : undefined,
    confirmar: pass.tried && pass.confirmar !== pass.nueva ? "Las contraseñas no coinciden" : undefined,
  };
  // Simula la carga de datos al entrar a "Pruebas" (muestra el skeleton)
  const [loadingItems, setLoadingItems] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const toast = useToast();
  const [splash, setSplash] = useState(flow);
  const [logged, setLogged] = useState(!flow);
  const [portal, setPortal] = useState(flow);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string>();
  const [notifications, setNotifications] = useState([
    {
      id: "n1",
      type: "Lotes bloqueados por vencimiento",
      title: "1 lote(s) bloqueado(s) por vencimiento",
      description:
        "Se bloquearon para venta y despacho 1 lote(s) vencido(s) con existencias, valorizados en S/ 11.90: L001-1000 (vencido 02/12/2026). Gestiónalos por canje, devolución al proveedor, merma o desmedro.",
      company: "Comercial Andina Norte SAC",
      date: "3/12/26, 12:41 a. m.",
      read: false,
    },
    {
      id: "n2",
      type: "Usuarios",
      title: "Nuevo usuario registrado",
      description: "Se creó la cuenta de un nuevo integrante del equipo.",
      company: "Comercial Andina Norte SAC",
      date: "2/12/26, 6:15 p. m.",
      read: true,
    },
  ]);

  const markRead = (id: string) => {
    setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    if (!muted) playSound("campanita");
  };
  const goToNotifications = () => {
    setModuleId("general");
    setScreenId("notificaciones");
  };

  useEffect(() => {
    if (screenId !== "pruebas") return;
    setLoadingItems(true);
    const t = setTimeout(() => setLoadingItems(false), 1500);
    return () => clearTimeout(t);
  }, [screenId]);

  const mod = modules.find((m) => m.id === moduleId);
  const screen = mod?.screens?.find((s) => s.id === screenId);

  return (
    <>
    {splash && (
      <SplashScreen
        logo={<img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />}
        onFinish={() => setSplash(false)}
      />
    )}
    {!logged && portal ? (
      <PortalPage
        {...kstPortal}
        onLogin={() => setPortal(false)}
      />
    ) : !logged ? (
      <LoginPage
        onBack={() => setPortal(true)}
        logo={<img src={kstLogo} alt="KST-DEVs" className="h-full w-full object-contain" />}
        loading={loginLoading}
        error={loginError}
        onForgotPassword={() => console.log("Recuperar contraseña")}
        googleIcon={<img src={googleLogo} alt="" className="h-5 w-5" />}
        onGoogleLogin={() => {
          setLogged(true);
          playSound("exito");
        }}
        onSubmit={({ user, password }) => {
          setLoginError(undefined);
          setLoginLoading(true);
          setTimeout(() => {
            setLoginLoading(false);
            if (user === "admin" && password === "admin") {
              setLogged(true);
              playSound("exito");
            } else {
              setLoginError("Usuario o contraseña incorrectos");
              playSound("error");
            }
          }, 800);
        }}
      />
    ) : (
    <AppLayout
      defaultSidebarOpen={defaultSidebarOpen}
      storageKey={remember ? "kst-sidebar" : null}
      version={`v${pkg.version}`}
      logo={<img src={kstLogo} alt="KST-DEVs" className="h-32 w-32 object-contain" />}
      logoCollapsed={<img src={kstLogo40} alt="KST-DEVs" className="h-10 w-10 object-contain" />}
      modules={modules}
      activeModuleId={moduleId}
      activeScreenId={screenId}
      onSelectModule={(id) => {
        setModuleId(id);
        // Si el módulo no tiene submódulos, se abre directo
        if (!modules.find((m) => m.id === id)?.screens?.length) setScreenId("");
      }}
      onSelectScreen={(m, s) => {
        setModuleId(m);
        setScreenId(s);
      }}
      user={{ name: "Administrador (admin)", role: "Acceso total al sistema" }}
      notifications={notifications}
      onNotificationClick={(id) => {
        markRead(id);
        goToNotifications();
      }}
      onViewAllNotifications={goToNotifications}
      userMenu={[
        {
          id: "config",
          label: "Configuración",
          onClick: () => {
            setModuleId("configuracion");
            setScreenId("");
          },
        },
        {
          id: "sonidos",
          label: "Sonidos",
          hint: sounds ? "Activados" : "Desactivados",
          onClick: () => {
            const next = !sounds;
            setSoundsEnabled(next);
            setSounds(next);
            if (next) playSound("clic");
          },
        },
        { id: "cuenta", label: "Gestionar mi cuenta" },
        { id: "ayuda", label: "Ayuda", hint: "Próximamente", disabled: true },
        { id: "salir", label: "Cerrar sesión", danger: true, dividerBefore: true, onClick: () => {
            setLogged(false);
            setPortal(true);
          } },
      ]}
      headerContent={
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-neutral-500">{mod?.label}</p>
          <h1 className="truncate text-lg font-semibold">{screen?.label ?? mod?.label}</h1>
        </div>
      }
    >
      {screenId === "pruebas" ? (
        <DataTablePage
          rows={items}
          loading={loadingItems}
          getRowId={(r) => r.id}
          searchPlaceholder="Buscar por nombre…"
          emptyAction={<EmptyAction onClick={() => setItems(ejemploItems)}>Restaurar registros de ejemplo</EmptyAction>}
          searchText={(r) => r.nombre}
          filters={[
            {
              key: "estado",
              label: "Estado",
              options: [
                ["", "Todos"],
                ["Activo", "Activo"],
                ["Inactivo", "Inactivo"],
              ],
              match: (r, v) => r.estado === v,
            },
          ]}
          toolbarActions={
            <button
              type="button"
              onClick={() => console.log("Nuevo")}
              className="flex h-11 items-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600"
            >
              + Nuevo
            </button>
          }
          columns={[
            { key: "nombre", header: "Nombre", render: (r) => <span className="font-medium text-white">{r.nombre}</span> },
            { key: "fecha", header: "Fecha de creación", render: (r) => r.fecha },
            {
              key: "estado",
              header: "Estado",
              render: (r) =>
                r.estado === "Activo" ? <StatusBadge tone="success">Activo</StatusBadge> : <StatusBadge tone="neutral">Inactivo</StatusBadge>,
            },
            {
              key: "acciones",
              header: "Acciones",
              align: "center",
              render: (r) => (
                <div className="flex justify-center gap-2">
                  <ActionButton label="Ver" onClick={() => console.log("Ver", r.id)}>
                    {svg(<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>)}
                  </ActionButton>
                  <ActionButton label="Editar" onClick={() => console.log("Editar", r.id)}>
                    {svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>)}
                  </ActionButton>
                  <ActionButton label="Eliminar" danger onClick={() => setDeleteId(r.id)}>
                    {svg(<><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></>)}
                  </ActionButton>
                </div>
              ),
            },
          ]}
        />
      ) : screenId === "roles" ? (
        <RolesPage usuarios={usuarios.filter((u) => !u.eliminado)} />
      ) : screenId === "usuarios" ? (
        <DataTablePage
          rows={usuarios.filter((u) => !u.eliminado)}
          getRowId={(r) => r.id}
          searchPlaceholder="Buscar por nombre o correo…"
          searchText={(r) => `${r.nombre} ${r.correo}`}
          filters={[
            {
              key: "rol",
              label: "Rol",
              options: [["", "Todos"], ["Administrador", "Administrador"], ["Vendedor", "Vendedor"], ["Almacén", "Almacén"]],
              match: (r, v) => r.rol === v,
            },
            {
              key: "estado",
              label: "Estado",
              options: [["", "Todos"], ["Activo", "Activo"], ["Bloqueado", "Bloqueado"]],
              match: (r, v) => r.estado === v,
            },
          ]}
          toolbarActions={
            <>
              <button type="button" className="flex h-11 items-center gap-2 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-600">
                + Nuevo usuario
              </button>
              <button
                type="button"
                onClick={() => {
                  setModuleId("seguridad");
                  setScreenId("roles");
                }}
                className="flex h-11 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-900 px-4 text-sm font-semibold text-neutral-200 hover:bg-neutral-800"
              >
                {svg(<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />)}
                Roles
              </button>
            </>
          }
          columns={[
            {
              key: "nombre",
              header: "Usuario",
              render: (r) => (
                <span className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-950/60 text-xs font-bold text-red-400">
                    {r.nombre.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
                  </span>
                  <span>
                    <span className="block font-medium text-white">{r.nombre}</span>
                    <span className="block text-xs text-neutral-500">{r.correo}</span>
                  </span>
                </span>
              ),
            },
            { key: "rol", header: "Rol", render: (r) => r.rol },
            {
              key: "estado",
              header: "Estado",
              render: (r) => (r.estado === "Activo" ? <StatusBadge tone="success">Activo</StatusBadge> : <StatusBadge tone="danger">Bloqueado</StatusBadge>),
            },
            {
              key: "acciones",
              header: "Acciones",
              align: "center",
              render: (r) => (
                <div className="flex justify-center gap-2">
                  <ActionButton label="Editar usuario" onClick={() => setEditUser({ ...r })}>{svg(<><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>)}</ActionButton>
                  <ActionButton
                    label="Cambiar contraseña"
                    onClick={() => {
                      setPass({ actual: "", nueva: "", confirmar: "", tried: false });
                      setPassUser(r);
                    }}
                  >{svg(<><path d="M6 11h12v9H6z" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>)}</ActionButton>
                  <ActionButton label="Eliminar usuario" danger onClick={() => setDeleteUserId(r.id)}>
                    {svg(<><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /></>)}
                  </ActionButton>
                </div>
              ),
            },
          ]}
        />
      ) : screenId === "notificaciones" ? (
        <NotificationsPage
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={() => {
            const before = notifications;
            setNotifications((list) => list.map((n) => ({ ...n, read: true })));
            if (!muted) playSound("exito");
            toast({
              type: "success",
              title: "Todas marcadas como leídas",
              action: { label: "Deshacer", onClick: () => setNotifications(before) },
            });
          }}
          muted={muted}
          onToggleMute={() => setMuted((v) => !v)}
        />
      ) : (
        <div className="space-y-4">
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="rounded-lg border border-neutral-800 bg-neutral-950 p-6 text-neutral-400">
              Contenido de {screen?.label ?? mod?.label} — bloque {i + 1}
            </div>
          ))}
        </div>
      )}
    </AppLayout>
    )}
    {/* EDITAR USUARIO (emergente) */}
    <Modal
      open={editUser !== null}
      onClose={() => setEditUser(null)}
      title="Editar usuario"
      footer={
        <>
          <ModalButton autoFocus onClick={() => setEditUser(null)}>Cancelar</ModalButton>
          <ModalButton
            tone="primary"
            onClick={() => {
              if (!editUser || editErrors.nombre || editErrors.correo) return;
              setUsuarios((l) => l.map((u) => (u.id === editUser.id ? editUser : u)));
              toast({ type: "success", title: "Usuario actualizado", text: editUser.nombre });
              setEditUser(null);
            }}
          >
            Guardar cambios
          </ModalButton>
        </>
      }
    >
      {editUser && (
        <div className="grid gap-4 text-left sm:grid-cols-2">
          <TextField className="sm:col-span-2" label="Nombre" value={editUser.nombre} error={editErrors.nombre} onChange={(e) => setEditUser({ ...editUser, nombre: e.target.value })} />
          <TextField className="sm:col-span-2" label="Correo" type="email" value={editUser.correo} error={editErrors.correo} onChange={(e) => setEditUser({ ...editUser, correo: e.target.value })} />
          <SelectField
            label="Rol"
            value={editUser.rol}
            onChange={(v) => setEditUser({ ...editUser, rol: v as Usuario["rol"] })}
            options={[["Administrador", "Administrador"], ["Vendedor", "Vendedor"], ["Almacén", "Almacén"]]}
          />
          <SelectField
            label="Estado"
            value={editUser.estado}
            onChange={(v) => setEditUser({ ...editUser, estado: v as Usuario["estado"] })}
            options={[["Activo", "Activo"], ["Bloqueado", "Bloqueado"]]}
          />
        </div>
      )}
    </Modal>

    {/* CAMBIAR CONTRASEÑA (emergente) */}
    <Modal
      open={passUser !== null}
      onClose={() => setPassUser(null)}
      title="Cambiar contraseña"
      maxWidth={440}
      footer={
        <>
          <ModalButton autoFocus onClick={() => setPassUser(null)}>Cancelar</ModalButton>
          <ModalButton
            tone="primary"
            onClick={() => {
              const ok =
                (!pideActual || (!!pass.actual && pass.nueva !== pass.actual)) && pass.nueva.length >= 8 && pass.nueva === pass.confirmar;
              if (!ok) return setPass((p) => ({ ...p, tried: true }));
              toast({ type: "success", title: "Contraseña actualizada", text: passUser?.nombre });
              setPassUser(null);
            }}
          >
            Cambiar contraseña
          </ModalButton>
        </>
      }
    >
      {passUser && (
        <div className="space-y-4 text-left">
          <p className="text-sm">
            Usuario: <b className="text-white">{passUser.nombre}</b> · {passUser.correo}
          </p>
          {pideActual && <TextField label="Contraseña actual" type="password" autoComplete="current-password" value={pass.actual} error={passErrors.actual} onChange={(e) => setPass({ ...pass, actual: e.target.value })} />}
          {!pideActual && (
            <p className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-2 text-xs text-neutral-400">
              Como administrador puedes asignar una nueva contraseña sin conocer la anterior.
            </p>
          )}
          <TextField label="Nueva contraseña" type="password" autoComplete="new-password" value={pass.nueva} error={passErrors.nueva} hint="Mínimo 8 caracteres" onChange={(e) => setPass({ ...pass, nueva: e.target.value })} />
          <TextField label="Confirmar contraseña" type="password" autoComplete="new-password" value={pass.confirmar} error={passErrors.confirmar} onChange={(e) => setPass({ ...pass, confirmar: e.target.value })} />
        </div>
      )}
    </Modal>

    {/* Usuarios: se muestra "Eliminar" pero internamente es borrado lógico (eliminado: true) */}
    <ConfirmDialog
      open={deleteUserId !== null}
      title="Eliminar usuario"
      message={<>¿Eliminar a <b className="text-white">{usuarios.find((u) => u.id === deleteUserId)?.nombre}</b>? Ya no podrá ingresar al sistema.</>}
      onCancel={() => setDeleteUserId(null)}
      onConfirm={() => {
        const id = deleteUserId;
        const nombre = usuarios.find((u) => u.id === id)?.nombre;
        setUsuarios((l) => l.map((u) => (u.id === id ? { ...u, eliminado: true } : u)));
        setDeleteUserId(null);
        toast({
          type: "success",
          title: "Usuario eliminado",
          text: nombre,
          group: "eliminar-usuario",
          action: { label: "Deshacer", onClick: () => setUsuarios((l) => l.map((u) => (u.id === id ? { ...u, eliminado: false } : u))) },
        });
      }}
    />
    <ConfirmDialog
      open={deleteId !== null}
      title="Eliminar registro"
      message={<>¿Eliminar <b className="text-white">{items.find((x) => x.id === deleteId)?.nombre}</b>? Esta acción no se puede deshacer.</>}
      onCancel={() => {
        setDeleteId(null);
        toast({ type: "error", title: "Eliminación cancelada", text: "El registro sigue activo." });
      }}
      onConfirm={() => {
        setItems((l) => l.filter((x) => x.id !== deleteId));
        setDeleteId(null);
        toast({ type: "success", title: "Registro eliminado", text: "Se borró de forma permanente." });
        playSound("exito");
      }}
    />
    </>
  );
}

export const Abierto: Story = { render: () => <ToastProvider><Demo /></ToastProvider> };
export const MenuCerrado: Story = { render: () => <ToastProvider><Demo defaultSidebarOpen={false} remember={false} /></ToastProvider> };
/** Recorrido completo: Splash → Portal → Login (admin/admin) → App */
export const FlujoCompleto: Story = { render: () => <ToastProvider><Demo flow /></ToastProvider> };
