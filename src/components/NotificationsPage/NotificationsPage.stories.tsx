import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { NotificationsPage } from "./NotificationsPage";
import { ToastProvider, useToast } from "../Toast";

/*
  Notificaciones (HU-012)
  ───────────────────────
  Búsqueda, filtros, marcar una o todas como leídas (con Deshacer) y silenciar.
*/

const ejemplo = [
  { id: "n1", type: "Usuarios", title: "Nuevo usuario registrado", description: "Se creó la cuenta de un nuevo integrante del equipo.", company: "KST-DEVs", date: "7/12/26, 9:15 a. m.", read: false },
  { id: "n2", type: "Sistema", title: "Tema actualizado", description: "Ahora puedes elegir entre oscuro, claro-oscuro y claro.", company: "KST-DEVs", date: "6/12/26, 6:40 p. m.", read: true },
  { id: "n3", type: "Seguridad", title: "Contraseña cambiada", description: "Se cambió la contraseña de la cuenta admin.", company: "KST-DEVs", date: "5/12/26, 11:02 a. m.", read: false },
];

function Demo() {
  const [list, setList] = useState(ejemplo);
  const [muted, setMuted] = useState(false);
  const toast = useToast();
  return (
    <div className="min-h-screen bg-page p-6 text-neutral-100">
      <NotificationsPage
        notifications={list}
        onMarkRead={(id) => setList((l) => l.map((n) => (n.id === id ? { ...n, read: true } : n)))}
        onMarkAllRead={() => {
          const before = list;
          setList((l) => l.map((n) => ({ ...n, read: true })));
          toast({ type: "success", title: "Todas marcadas como leídas", action: { label: "Deshacer", onClick: () => setList(before) } });
        }}
        muted={muted}
        onToggleMute={() => setMuted((v) => !v)}
      />
    </div>
  );
}

const meta: Meta = {
  title: "Pantallas/NotificationsPage",
  parameters: { layout: "fullscreen" },
};

export default meta;

export const PorDefecto: StoryObj = { render: () => <ToastProvider><Demo /></ToastProvider> };
