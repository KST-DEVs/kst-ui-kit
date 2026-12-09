import {
  siDiscord,
  siFacebook,
  siGithub,
  siInstagram,
  siPinterest,
  siTelegram,
  siTiktok,
  siTwitch,
  siWhatsapp,
  siX,
  siYoutube,
} from "simple-icons";

const networks = {
  facebook: siFacebook,
  instagram: siInstagram,
  whatsapp: siWhatsapp,
  youtube: siYoutube,
  tiktok: siTiktok,
  x: siX,
  github: siGithub,
  telegram: siTelegram,
  discord: siDiscord,
  twitch: siTwitch,
  pinterest: siPinterest,
} as const;

export type SocialNetwork = keyof typeof networks;

export const socialNetworks = Object.keys(networks) as SocialNetwork[];

export interface SocialIconProps {
  name: SocialNetwork;
  /** px (default 24) */
  size?: number;
  /** "brand" usa el color oficial, "mono" usa el color del texto */
  variant?: "brand" | "mono";
  className?: string;
  /** Nombre accesible (por defecto el nombre de la red) */
  label?: string;
}

export function SocialIcon({ name, size = 24, variant = "brand", className = "", label }: SocialIconProps) {
  const icon = networks[name];
  const color = variant === "brand" ? `#${icon.hex}` : "currentColor";
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={color}
      className={`shrink-0 ${className}`}
      role="img"
      aria-label={label ?? icon.title}
    >
      <path d={icon.path} />
    </svg>
  );
}
