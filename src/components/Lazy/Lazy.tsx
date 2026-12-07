import { useState, type ReactNode } from "react";
import { useInView } from "../../hooks";

export interface LazyImageProps {
  src: string;
  alt: string;
  /** Proporción para reservar el espacio y que la página no salte (default "16/9") */
  aspect?: string;
  className?: string;
}

/*
  Antes de llegar      Cargando           Cargada
  ┌──────────┐        ┌──────────┐       ┌──────────┐
  │ ░░░░░░░░ │  →     │ ▒▒brillo▒│  →    │  🖼 foto │ (aparece con fundido)
  └──────────┘        └──────────┘       └──────────┘
  · Solo pide la imagen cuando está a 120 px de verse
  · Reserva el espacio exacto (aspect) → nada salta
*/
export function LazyImage({ src, alt, aspect = "16/9", className = "" }: LazyImageProps) {
  const { ref, inView } = useInView<HTMLDivElement>();
  const [loaded, setLoaded] = useState(false);

  return (
    <div ref={ref} style={{ aspectRatio: aspect }} className={`relative overflow-hidden bg-neutral-800 ${className}`}>
      {!loaded && <span aria-hidden="true" className="kst-sk-shimmer absolute inset-0"><span className="kst-sk h-full w-full !rounded-none" /></span>}
      {inView && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

/** Renderiza sus hijos solo cuando la sección se acerca a la pantalla */
export function LazySection({
  children,
  minHeight = 200,
  placeholder,
}: {
  children: ReactNode;
  /** Alto reservado mientras no se carga */
  minHeight?: number;
  placeholder?: ReactNode;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} style={inView ? undefined : { minHeight }}>
      {inView ? children : placeholder}
    </div>
  );
}
