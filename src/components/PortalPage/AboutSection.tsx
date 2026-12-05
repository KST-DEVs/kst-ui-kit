import { ImageBox, SectionHeading } from "./shared";

export interface AboutSectionProps {
  kicker?: string;
  title: string;
  /** Hasta 3 fotos: 1 grande arriba y 2 abajo */
  images?: { src?: string; alt?: string }[];
  /** Ej. Historia, Misión, Visión */
  blocks: { title: string; text: string }[];
}

/*
 ┌──────────────────┐   SOBRE NOSOTROS
 │   foto grande    │   Título
 └──────────────────┘   ───
 ┌───────┐┌───────┐    Historia …
 │ foto  ││ foto  │    Misión …
 └───────┘└───────┘    Visión …
*/
export function AboutSection({ kicker = "Sobre nosotros", title, images = [{}, {}, {}], blocks }: AboutSectionProps) {
  const [big, a, b] = images;
  return (
    <section id="nosotros" className="scroll-mt-20 flex min-h-[calc(100vh-5rem)] flex-col justify-center bg-white py-24 text-neutral-900">
      <div className="mx-auto w-full grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
        <div className="grid w-full max-w-md gap-3 justify-self-center lg:justify-self-end">
          <div className="aspect-[4/3]">
            <ImageBox src={big?.src} alt={big?.alt} />
          </div>
          {(a || b) && (
            <div className="grid grid-cols-2 gap-3">
              <div className="aspect-square">
                <ImageBox src={a?.src} alt={a?.alt} />
              </div>
              <div className="aspect-square">
                <ImageBox src={b?.src} alt={b?.alt} />
              </div>
            </div>
          )}
        </div>

        <div>
          <SectionHeading kicker={kicker} title={title} light />
          <div className="mt-10 space-y-8">
            {blocks.map((bl) => (
              <div key={bl.title}>
                <h3 className="text-xl font-bold">{bl.title}</h3>
                <p className="mt-3 text-lg leading-relaxed text-neutral-500">{bl.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
