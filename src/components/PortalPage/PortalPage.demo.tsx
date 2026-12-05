import type { PortalPageProps } from "./PortalPage";
import kstLogo from "../../assets/kst-logo.svg";
import kstLogo40 from "../../assets/kst-logo-40.svg";

/* Todo es de EJEMPLO (datos inventados). Para un cliente real, cambia textos y fotos. */

const links = [
  { id: "inicio", label: "Inicio" },
  { id: "servicios", label: "Servicios" },
  { id: "contacto", label: "Contáctanos" },
  { id: "ubicacion", label: "Ubicación" },
  { id: "nosotros", label: "Sobre nosotros" },
];

/* REGLA: el logo va solo como imagen. Nunca se le agrega el nombre en texto al lado. */
const brandLogo = (src: string, label: string) => <img src={src} alt={label} className="h-full w-auto object-contain" />;

/** Portal de KST-DEVs (rojo) */
export const kstPortal: Omit<PortalPageProps, "onLogin"> = {
  accent: "#dc2626",
  brand: "KST-DEVs",
  navLogo: brandLogo(kstLogo40, "KST-DEVs"),
  links,
  hero: {
    logo: brandLogo(kstLogo, "KST-DEVs"),
    images: [{}, {}, {}],
    kicker: "Software a medida",
    title: (
      <>
        Sistemas que hacen <span className="text-[var(--kst-accent)]">crecer</span> tu negocio
      </>
    ),
    subtitle: "Aplicaciones web, sistemas de gestión, SaaS y APIs.",
    cta: { label: "Cotiza tu proyecto" },
  },
  services: {
    title: "Nuestros planes",
    packages: [
      { name: "Portal web", price: "Desde S/ 800", features: ["Diseño a medida", "Botón de WhatsApp", "Mapa y redes"] },
      { name: "Sistema de gestión", price: "Desde S/ 3 000", highlighted: true, features: ["Usuarios y roles", "Reportes", "Soporte 3 meses"] },
      { name: "SaaS / a medida", price: "Cotización", features: ["Multiempresa", "Integraciones", "Escalable"] },
    ],
  },
  contact: {
    images: [{}, {}],
    title: "Cuéntanos qué necesitas construir",
    text: "Escríbenos por WhatsApp y coordinamos una reunión.",
    whatsapp: { number: "51900000000", message: "Hola, quiero cotizar un proyecto" },
    items: [
      { icon: "phone", label: "Teléfono", value: "+51 900 000 000", href: "tel:+51900000000" },
      { icon: "mail", label: "Correo", value: "contacto@ejemplo.com", href: "mailto:contacto@ejemplo.com" },
    ],
    socials: [
      { name: "GitHub", href: "https://github.com/KST-DEVs" },
      { name: "LinkedIn", href: "#" },
    ],
  },
  about: {
    title: "Somos KST-DEVs",
    blocks: [
      { title: "Quiénes somos", text: "Un equipo de cuatro desarrolladores que construye software a medida para negocios reales." },
      { title: "Misión", text: "Crear sistemas simples, rápidos y seguros que resuelvan problemas concretos." },
      { title: "Visión", text: "Ser el equipo de confianza de las empresas que quieren digitalizarse." },
    ],
  },
  footer: {
    logo: brandLogo(kstLogo40, "KST-DEVs"),
    tagline: "Software a medida",
    socials: [{ name: "GitHub", href: "https://github.com/KST-DEVs" }],
    contactLines: ["+51 900 000 000", "contacto@ejemplo.com"],
    credit: "Hecho con KST UI Kit",
  },
};

/** Ejemplo de cliente ficticio (dorado), tipo estudio fotográfico */
export const studioPortal: Omit<PortalPageProps, "onLogin"> = {
  accent: "#d4a24c",
  accentInk: "#1a1405",
  brand: "Estudio Lumen",
  navLogo: <span className="font-serif text-2xl italic text-[var(--kst-accent)]">Lumen</span>,
  links,
  hero: {
    logo: <span className="font-serif text-6xl italic text-[var(--kst-accent)]">Lumen</span>,
    images: [{}, {}, {}, {}],
    kicker: "Momentos que perduran",
    title: (
      <>
        Momentos <span className="text-[var(--kst-accent)]">únicos</span>, recuerdos{" "}
        <span className="text-[var(--kst-accent)]">para siempre</span>
      </>
    ),
    subtitle: "Fotografía escolar, quinceañeras, bodas y sesiones especiales.",
    cta: { label: "Contáctanos" },
  },
  services: {
    title: "Paquetes",
    packages: [
      { name: "Sesión básica", price: "S/ 150", features: ["1 hora", "20 fotos editadas"] },
      { name: "Quinceañera", price: "S/ 600", highlighted: true, features: ["Sesión + evento", "Álbum impreso", "Video resumen"] },
      { name: "Boda", price: "Desde S/ 1 200", features: ["Cobertura completa", "2 fotógrafos", "Álbum premium"] },
    ],
  },
  contact: {
    images: [{}, {}],
    title: "Cuéntanos qué momento quieres guardar",
    text: "Escríbenos por WhatsApp y coordinamos tu sesión.",
    whatsapp: { number: "51900000000", message: "Hola, quiero reservar una sesión" },
    items: [
      { icon: "phone", label: "Teléfono", value: "+51 900 000 000", href: "tel:+51900000000" },
      { icon: "mail", label: "Correo", value: "hola@estudiolumen.com", href: "mailto:hola@estudiolumen.com" },
    ],
    socials: [
      { name: "Instagram", href: "#" },
      { name: "Facebook", href: "#" },
      { name: "TikTok", href: "#" },
    ],
  },
  location: {
    address: "Av. Ejemplo 123, Lima",
    mapQuery: "Plaza de Armas de Lima",
    schedule: "Lunes a sábado · 9:00 a. m. a 8:00 p. m.",
    reference: "Frente al parque principal, puerta negra.",
  },
  about: {
    title: "Estudio Lumen",
    blocks: [
      { title: "Historia", text: "Empezamos con una cámara y la idea de que cada familia merece buenos recuerdos." },
      { title: "Misión", text: "Capturar los momentos importantes con trato cercano y calidad profesional." },
      { title: "Visión", text: "Ser el estudio de confianza de las familias y colegios de la región." },
    ],
  },
  testimonials: {
    title: "Lo que dicen nuestros clientes",
    items: [
      { quote: "Las fotos de la promoción quedaron increíbles. Muy puntuales.", name: "Ana Torres", role: "Madre de familia" },
      { quote: "Nos hicieron sentir cómodos todo el día de la boda.", name: "Luis y María", role: "Boda" },
      { quote: "El álbum de quince superó lo que esperábamos.", name: "Carla Ruiz", role: "Quinceañera" },
    ],
  },
  footer: {
    logo: <span className="font-serif text-4xl italic text-[var(--kst-accent)]">Lumen</span>,
    tagline: "Momentos que perduran",
    socials: [
      { name: "Instagram", href: "#" },
      { name: "Facebook", href: "#" },
      { name: "TikTok", href: "#" },
    ],
    contactLines: ["+51 900 000 000", "hola@estudiolumen.com", "Av. Ejemplo 123, Lima", "Lunes a sábado · 9:00 a. m. a 8:00 p. m."],
  },
};
