import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "../Tooltip";

export interface LightboxImage {
  src: string;
  alt: string;
  /** Texto opcional debajo (pie de foto) */
  caption?: string;
}

export interface LightboxProps {
  images: LightboxImage[];
  /** Índice de la imagen abierta. null = cerrado */
  index: number | null;
  onClose: () => void;
  /** Se llama al cambiar de imagen (flechas / miniaturas) */
  onIndexChange?: (index: number) => void;
  /** Contenido extra arriba a la derecha (opcional) */
  actions?: ReactNode;
}

function clampIndex(i: number, len: number) {
  if (len <= 0) return 0;
  return ((i % len) + len) % len;
}

/*
  ┌──────────────────────────────────────────────────────────┐
  │ 1 / 4                                            [✕]    │
  │                                                          │
  │   [‹]              [  FOTO GRANDE  ]              [›]   │
  │                                                          │
  │                    pie de foto                           │
  └──────────────────────────────────────────────────────────┘
  · Clic fuera / Esc = cerrar
  · Flechas ← → = anterior / siguiente
*/
export function Lightbox({ images, index, onClose, onIndexChange, actions }: LightboxProps) {
  const open = index !== null && images.length > 0;
  const [internal, setInternal] = useState(0);
  const controlled = typeof onIndexChange === "function";
  const requested = open ? clampIndex(index as number, images.length) : 0;
  const safeIndex = controlled ? requested : (open ? clampIndex(internal, images.length) : 0);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const closeRef = useRef(onClose);
  const dialogRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open && !wasOpen.current && !controlled) setInternal(requested);
    wasOpen.current = open;
  }, [open, controlled, requested]);

  const go = useCallback(
    (next: number) => {
      if (!images.length) return;
      const n = clampIndex(next, images.length);
      if (controlled) onIndexChange?.(n);
      else setInternal(n);
    },
    [images.length, controlled, onIndexChange],
  );

  const prev = useCallback(() => go(safeIndex - 1), [go, safeIndex]);
  const next = useCallback(() => go(safeIndex + 1), [go, safeIndex]);

  useEffect(() => {
    if (!open) return;
    const prevActive = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      prevActive?.focus?.();
    };
  }, [open, prev, next]);

  if (!open || typeof document === "undefined") return null;

  const current = images[safeIndex];

  return createPortal(
    <div
      className="kst-anim fixed inset-0 z-[100] flex animate-[kst-fade_0.15s_ease-out] flex-col bg-black/92 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Visor de imágenes"
      tabIndex={-1}
      ref={dialogRef}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Barra superior */}
      <div className="flex items-center justify-between gap-4 px-1 pb-3 text-sm text-neutral-300">
        <span aria-live="polite" className="tabular-nums">
          {safeIndex + 1} / {images.length}
        </span>
        <div className="flex items-center gap-2">
          {actions}
          <Tooltip text="Cerrar" kbd="Esc">
            <button
              type="button"
              aria-label="Cerrar"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-6 w-6" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Cuerpo */}
      <div className="flex min-h-0 flex-1 items-center justify-center gap-3">
        {images.length > 1 && (
          <Tooltip text="Imagen anterior" kbd="←">
            <button
              type="button"
              aria-label="Imagen anterior"
              onClick={prev}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/80 text-neutral-200 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
          </Tooltip>
        )}

        <div className="flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
            {loadedSrc !== current.src && (
              <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
                <span className="h-10 w-10 animate-spin rounded-full border-[3px] border-neutral-700 border-t-red-500 motion-reduce:animate-none" />
              </div>
            )}
            <img
              key={current.src}
              src={current.src}
              alt={current.alt}
              loading="lazy"
              decoding="async"
              onLoad={() => setLoadedSrc(current.src)}
              className={`max-h-[calc(100vh-12rem)] max-w-full select-none rounded-md object-contain transition-opacity duration-200 motion-reduce:transition-none ${
                loadedSrc === current.src ? "opacity-100" : "opacity-0"
              }`}
              draggable={false}
            />
          </div>
          {current.caption && (
            <p className="mt-3 max-w-3xl px-4 text-center text-sm text-neutral-400">{current.caption}</p>
          )}
        </div>

        {images.length > 1 && (
          <Tooltip text="Imagen siguiente" kbd="→">
            <button
              type="button"
              aria-label="Imagen siguiente"
              onClick={next}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900/80 text-neutral-200 transition-colors hover:bg-neutral-800 hover:text-neutral-100"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true">
                <path d="m9 6 6 6-6 6" />
              </svg>
            </button>
          </Tooltip>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        Imagen {safeIndex + 1} de {images.length}: {current.alt}
      </p>
    </div>,
    document.body,
  );
}

export interface LightboxGalleryProps {
  images: LightboxImage[];
  /** Miniatura (si no se pasa, se usa la imagen) */
  thumbnails?: string[];
  className?: string;
  /** Clases para cada miniatura */
  thumbClassName?: string;
}

/** Galería de miniaturas que abre el Lightbox al hacer clic */
export function LightboxGallery({
  images,
  thumbnails,
  className = "",
  thumbClassName = "aspect-square w-full rounded-lg object-cover",
}: LightboxGalleryProps) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <ul className={`grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 ${className}`}>
        {images.map((img, i) => (
          <li key={`${img.src}-${i}`}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden rounded-lg border border-neutral-800 bg-neutral-900 focus:outline-none focus:ring-2 focus:ring-red-700"
              aria-label={`Ver imagen: ${img.alt}`}
            >
              <img
                src={thumbnails?.[i] ?? img.src}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                className={`${thumbClassName} transition-transform duration-200 group-hover:scale-[1.02]`}
              />
              <span className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/15" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  );
}
