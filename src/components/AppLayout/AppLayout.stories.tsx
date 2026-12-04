import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppLayout } from "./AppLayout";
import { NotificationsPage } from "../NotificationsPage";
import type { AppModule } from "./SidebarNav";
import kstLogo from "../../assets/kst-logo.svg";
import kstLogo40 from "../../assets/kst-logo-40.svg";
import { playSound, setSoundsEnabled } from "../../sounds";

/* Íconos de ejemplo (trazo simple) */
const Icon = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
    {d}
  </svg>
);
const icons = {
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
    id: "reportes",
    label: "Reportes",
    icon: icons.list,
    screens: [
      { id: "resumen", label: "Resumen" },
      { id: "exportaciones", label: "Exportaciones" },
    ],
  },
  {
    id: "ejemplo",
    label: "Ejemplo",
    icon: icons.star,
    screens: [
      { id: "ejemplo-1", label: "Ejemplo 1" },
      { id: "ejemplo-2", label: "Ejemplo 2" },
    ],
  },
];

const meta: Meta<typeof AppLayout> = {
  title: "Plantillas/AppLayout",
  component: AppLayout,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof AppLayout>;

function Demo({ defaultSidebarOpen = true }: { defaultSidebarOpen?: boolean }) {
  const [moduleId, setModuleId] = useState("general");
  const [screenId, setScreenId] = useState("inicio");
  const [sounds, setSounds] = useState(true);
  const [muted, setMuted] = useState(false);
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

  const mod = modules.find((m) => m.id === moduleId);
  const screen = mod?.screens?.find((s) => s.id === screenId);

  return (
    <AppLayout
      defaultSidebarOpen={defaultSidebarOpen}
      logo={<img src={kstLogo} alt="KST-DEVs" className="h-32 w-32 object-contain" />}
      logoCollapsed={<img src={kstLogo40} alt="KST-DEVs" className="h-10 w-10 object-contain" />}
      modules={modules}
      activeModuleId={moduleId}
      activeScreenId={screenId}
      onSelectModule={setModuleId}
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
        { id: "config", label: "Configuración" },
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
        { id: "salir", label: "Cerrar sesión", danger: true, dividerBefore: true },
      ]}
      headerContent={
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-wider text-neutral-500">{mod?.label}</p>
          <h1 className="truncate text-lg font-semibold">{screen?.label ?? mod?.label}</h1>
        </div>
      }
    >
      {screenId === "notificaciones" ? (
        <NotificationsPage
          notifications={notifications}
          onMarkRead={markRead}
          onMarkAllRead={() => {
            setNotifications((list) => list.map((n) => ({ ...n, read: true })));
            if (!muted) playSound("exito");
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
  );
}

export const Abierto: Story = { render: () => <Demo /> };
export const MenuCerrado: Story = { render: () => <Demo defaultSidebarOpen={false} /> };
