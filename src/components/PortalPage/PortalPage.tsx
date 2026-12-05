import { useCallback, useRef, useState, type ReactNode } from "react";
import { accentVars } from "./shared";
import { PortalNavbar, type PortalNavLink } from "./PortalNavbar";
import { HeroCarousel, type HeroCarouselProps } from "./HeroCarousel";
import { ContactSection, type ContactSectionProps } from "./ContactSection";
import { LocationSection, type LocationSectionProps } from "./LocationSection";
import { AboutSection, type AboutSectionProps } from "./AboutSection";
import { ServicesSection, type ServicesSectionProps } from "./ServicesSection";
import { TestimonialsSection, type TestimonialsSectionProps } from "./TestimonialsSection";
import { PortalFooter, type PortalFooterProps } from "./PortalFooter";

export interface PortalPageProps {
  /** Color de acento (ej. "#dc2626" rojo KST, "#d4a24c" dorado) */
  accent?: string;
  /** Color del texto sobre el acento */
  accentInk?: string;
  brand: string;
  /** Logo para la barra superior (aparece al hacer scroll) */
  navLogo?: ReactNode;
  /**
   * Enlaces del menú. Los id válidos son las secciones que uses:
   * inicio · servicios · contacto · ubicacion · nosotros · testimonios
   */
  links: PortalNavLink[];
  onLogin?: () => void;
  loginLabel?: string;

  /* Secciones: pasa solo las que quieras mostrar (se muestran en este orden) */
  hero: HeroCarouselProps;
  services?: ServicesSectionProps;
  contact?: ContactSectionProps;
  location?: LocationSectionProps;
  about?: AboutSectionProps;
  testimonials?: TestimonialsSectionProps;
  footer: Omit<PortalFooterProps, "brand" | "links" | "onNavigate">;
}

/*
 PortalPage = Navbar + secciones opcionales + Footer
 ┌─────────────────────────────────────┐
 │ Navbar (transparente → sólida)      │
 │ HeroCarousel           (oscuro)     │
 │ ServicesSection        (oscuro)     │
 │ ContactSection         (claro)      │
 │ LocationSection        (oscuro)     │
 │ AboutSection           (claro)      │
 │ TestimonialsSection    (claro)      │
 │ PortalFooter           (oscuro)     │
 └─────────────────────────────────────┘
*/
export function PortalPage({
  accent = "#dc2626",
  accentInk = "#ffffff",
  brand,
  navLogo,
  links,
  onLogin,
  loginLabel,
  hero,
  services,
  contact,
  location,
  about,
  testimonials,
  footer,
}: PortalPageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [solid, setSolid] = useState(false);
  const [navLogo_, setNavLogo] = useState(false);
  const [active, setActive] = useState(links[0]?.id);

  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setSolid(el.scrollTop > 40);
    // REGLA: el logo de la barra aparece solo cuando el logo del hero ya no se ve
    const heroLogo = el.querySelector<HTMLElement>("[data-hero-logo]");
    if (heroLogo) {
      const barBottom = el.getBoundingClientRect().top + 80;
      setNavLogo(heroLogo.getBoundingClientRect().bottom <= barBottom);
    } else {
      setNavLogo(el.scrollTop > 40);
    }
    // Sección activa: la última cuyo inicio ya pasó la barra
    let current = links[0]?.id;
    for (const l of links) {
      const sec = el.querySelector<HTMLElement>(`#${l.id}`);
      if (sec && sec.offsetTop - 120 <= el.scrollTop) current = l.id;
    }
    setActive(current);
  }, [links]);

  const navigate = useCallback((id: string) => {
    const el = scrollRef.current;
    const sec = el?.querySelector<HTMLElement>(`#${id}`);
    if (el && sec) el.scrollTo({ top: id === "inicio" ? 0 : sec.offsetTop - 80, behavior: "smooth" });
  }, []);

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      style={accentVars(accent, accentInk)}
      className="kst-scroll h-screen overflow-y-auto bg-[#0b0b0d]"
    >
      <PortalNavbar
        logo={navLogo}
        links={links}
        activeId={active}
        solid={solid}
        showLogo={navLogo_}
        onNavigate={navigate}
        onLogin={onLogin}
        loginLabel={loginLabel}
      />
      <HeroCarousel
        {...hero}
        // Si el botón del hero no tiene acción, baja a "Contáctanos"
        cta={hero.cta && { ...hero.cta, onClick: hero.cta.onClick ?? (() => navigate(contact ? "contacto" : links[1]?.id ?? "inicio")) }}
      />
      {services && <ServicesSection {...services} />}
      {contact && <ContactSection {...contact} />}
      {location && <LocationSection {...location} />}
      {about && <AboutSection {...about} />}
      {testimonials && <TestimonialsSection {...testimonials} />}
      <PortalFooter {...footer} brand={brand} links={links} onNavigate={navigate} />
    </div>
  );
}
