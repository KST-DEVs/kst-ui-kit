import type { ReactNode } from "react";

/*
  Íconos del kit (trazo 24×24, sin relleno). Uso:
    <Icon name="trash" />            → 20 px, color del texto
    <Icon name="bell" size={24} />
  Ver todos en Storybook → Recursos → Iconos
*/
export const iconPaths = {
  // Navegación
  home: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  "chevron-right": <path d="m9 6 6 6-6 6" />,
  "chevron-left": <path d="m15 6-6 6 6 6" />,
  "chevron-down": <path d="m6 9 6 6 6-6" />,
  "chevron-up": <path d="m6 15 6-6 6 6" />,
  "arrow-up-right": <path d="M7 17 17 7M8 7h9v9" />,
  "arrow-left": <path d="M19 12H5M11 6l-6 6 6 6" />,
  external: <><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  // Acciones
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13.5 6.5l4 4" /></>,
  trash: <><path d="M4 7h16" /><path d="M9 7V4.5h6V7" /><path d="M6.5 7l1 13h9l1-13" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  "eye-off": <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /><path d="m3 3 18 18" /></>,
  copy: <><path d="M9 9h10v11H9z" /><path d="M5 15V4h10" /></>,
  share: <><path d="M12 15V4M8 8l4-4 4 4" /><path d="M5 13v7h14v-7" /></>,
  upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 20h16" /></>,
  download: <><path d="M12 4v12M7 11l5 5 5-5" /><path d="M4 20h16" /></>,
  filter: <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" />,
  refresh: <><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></>,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  "check-double": <><path d="m2 12 5 5L18 6" /><path d="m12 16 1 1L22 8" /></>,
  "more-horizontal": <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  save: <><path d="M5 4h11l3 3v13H5z" /><path d="M8 4v5h7V4M8 20v-6h8v6" /></>,
  print: <><path d="M7 9V4h10v5" /><rect x="4" y="9" width="16" height="7" rx="1" /><path d="M7 14h10v6H7z" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  logout: <><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4M6 12h10" /></>,
  // Comunicación y estado
  bell: <><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>,
  "bell-off": <><path d="M8.7 3.6A6 6 0 0 1 18 8c0 4 1 6.3 1.9 7.6" /><path d="M17 17H3s3-2 3-9c0-.7.1-1.4.4-2" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /><path d="m3 3 18 18" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" />,
  phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5h.01" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01" /></>,
  alert: <><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17h.01" /></>,
  "alert-circle": <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></>,
  "cloud-off": <><path d="M7 18.5h9.5a3.5 3.5 0 0 0 .8-6.9A5.5 5.5 0 0 0 6.9 10.2 4.2 4.2 0 0 0 7 18.5z" /><path d="M4 4l16 16" /></>,
  lock: <><path d="M6 11h12v9H6z" /><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" /></>,
  shield: <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />,
  // Personas
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2 20a7 7 0 0 1 14 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20a7 7 0 0 0-4-6.3" /></>,
  // Negocio
  cart: <><circle cx="9" cy="20" r="1.5" /><circle cx="18" cy="20" r="1.5" /><path d="M2 3h3l2.5 12h12l2-8H6.2" /></>,
  box: <><path d="M21 8 12 3 3 8v8l9 5 9-5z" /><path d="m3 8 9 5 9-5" /><path d="M12 13v8" /></>,
  truck: <><path d="M2 6h12v10H2z" /><path d="M14 9h4l4 4v3h-8" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></>,
  receipt: <><path d="M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z" /><path d="M9 8h6M9 12h6M9 16h3.5" /></>,
  invoice: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" /><path d="M12.8 7.5h-1.6a1 1 0 0 0 0 2h1.6" /></>,
  money: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /><path d="M6 10v4M18 10v4" /></>,
  chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  list: <><path d="m3 6 1.5 1.5L7 5" /><path d="m3 12 1.5 1.5L7 11" /><path d="m3 18 1.5 1.5L7 17" /><path d="M10 6h11M10 12h11M10 18h11" /></>,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  folder: <path d="M3 6h6l2 2h10v11H3z" />,
  calendar: <><path d="M4 6.5h16v13H4z" /><path d="M8 4v4M16 4v4M4 10.5h16" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pin: <><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" /></>,
  // Sistema
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z" />,
  sound: <><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></>,
  "sound-off": <><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="m17 9 5 6M22 9l-5 6" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  moon: <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />,
  code: <path d="m8 9-4 3 4 3M16 9l4 3-4 3M14 5l-4 14" />,
  cloud: <path d="M7 18.5h9.5a3.5 3.5 0 0 0 .8-6.9A5.5 5.5 0 0 0 6.9 10.2 4.2 4.2 0 0 0 7 18.5z" />,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  smartphone: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof iconPaths;

export interface IconProps {
  name: IconName;
  /** px (default 20) */
  size?: number;
  /** Grosor del trazo (default 2) */
  strokeWidth?: number;
  className?: string;
  /** Si el ícono va solo y significa algo, ponle label (para lectores de pantalla) */
  label?: string;
}

export function Icon({ name, size = 20, strokeWidth = 2, className = "", label }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {iconPaths[name]}
    </svg>
  );
}

/** Grupos para la galería */
export const iconGroups: Record<string, IconName[]> = {
  Navegación: ["home", "menu", "close", "chevron-right", "chevron-left", "chevron-down", "chevron-up", "arrow-up-right", "arrow-left", "external"],
  Acciones: ["search", "plus", "edit", "trash", "eye", "eye-off", "copy", "share", "upload", "download", "filter", "refresh", "check", "check-double", "more-horizontal", "save", "print", "link", "logout"],
  "Comunicación y estado": ["bell", "bell-off", "mail", "chat", "phone", "info", "help", "alert", "alert-circle", "cloud-off", "lock", "shield"],
  Personas: ["user", "users"],
  Negocio: ["cart", "box", "truck", "receipt", "invoice", "money", "chart", "list", "file", "folder", "calendar", "clock", "pin", "image"],
  Sistema: ["gear", "star", "sound", "sound-off", "sun", "moon", "code", "cloud", "monitor", "smartphone"],
};

/** Palabras en español para el buscador de la galería */
export const iconKeywords: Partial<Record<IconName, string>> = {
  home: "inicio casa",
  menu: "menú hamburguesa",
  close: "cerrar salir x",
  "chevron-right": "flecha derecha siguiente",
  "chevron-left": "flecha izquierda anterior",
  "chevron-down": "flecha abajo desplegar",
  "chevron-up": "flecha arriba",
  "arrow-up-right": "ir abrir enlace",
  "arrow-left": "volver atrás",
  external: "abrir externo nueva pestaña",
  search: "buscar lupa",
  plus: "agregar nuevo más crear",
  edit: "editar lápiz modificar",
  trash: "eliminar borrar basura",
  eye: "ver mostrar ojo",
  "eye-off": "ocultar",
  copy: "copiar duplicar",
  share: "compartir",
  upload: "subir cargar",
  download: "descargar bajar",
  filter: "filtro filtrar embudo",
  refresh: "recargar actualizar reintentar",
  check: "listo ok correcto confirmar",
  "check-double": "leído leídas",
  "more-horizontal": "más opciones menú puntos suspensivos",
  save: "guardar",
  print: "imprimir impresora",
  link: "enlace vínculo",
  logout: "cerrar sesión salir",
  bell: "notificaciones campana",
  "bell-off": "silenciar",
  mail: "correo email sobre",
  chat: "mensaje whatsapp chat",
  phone: "teléfono llamar celular",
  info: "información",
  help: "ayuda pregunta",
  alert: "alerta advertencia peligro",
  "alert-circle": "error",
  "cloud-off": "sin conexión offline internet",
  lock: "candado bloqueado permiso",
  shield: "seguridad escudo",
  user: "usuario persona perfil cuenta",
  users: "usuarios equipo personas clientes",
  cart: "carrito compras",
  box: "caja producto inventario almacén",
  truck: "camión transporte envío despacho",
  receipt: "comprobante boleta ticket recibo pago",
  invoice: "factura comprobante documento pago",
  money: "dinero pago efectivo caja venta",
  chart: "gráfico reporte estadística",
  list: "lista tareas",
  file: "archivo documento",
  folder: "carpeta",
  calendar: "calendario fecha",
  clock: "reloj hora horario",
  pin: "ubicación mapa dirección",
  image: "imagen foto",
  gear: "configuración ajustes engranaje",
  star: "estrella favorito",
  sound: "sonido volumen",
  "sound-off": "silencio mute",
  sun: "claro día tema",
  moon: "oscuro noche tema",
  code: "código",
  cloud: "nube",
  monitor: "computadora pantalla pc",
  smartphone: "celular móvil",
};
