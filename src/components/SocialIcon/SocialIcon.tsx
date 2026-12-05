import { siFacebook, siInstagram, siTiktok, siWhatsapp } from "simple-icons";

/*
  Logos de redes sociales.
  NO se dibujan a mano: vienen del paquete "simple-icons", que trae los logos
  oficiales de cada marca en SVG. Así se respetan sus formas y colores.

    <SocialIcon name="whatsapp" />            → color oficial de la marca
    <SocialIcon name="instagram" mono />      → del color del texto (ej. gris/blanco)
*/
const brands = {
  whatsapp: siWhatsapp,
  facebook: siFacebook,
  instagram: siInstagram,
  tiktok: siTiktok,
} as const;

export type SocialName = keyof typeof brands;

export function SocialIcon({
  name,
  size = 20,
  mono = false,
  className = "",
}: {
  name: SocialName;
  size?: number;
  /** true: usa el color del texto en lugar del color oficial */
  mono?: boolean;
  className?: string;
}) {
  const b = brands[name];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role="img"
      aria-label={b.title}
      fill={mono ? "currentColor" : `#${b.hex}`}
      className={`shrink-0 ${className}`}
    >
      <path d={b.path} />
    </svg>
  );
}

export const socialNames = Object.keys(brands) as SocialName[];
