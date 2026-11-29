import { Reveal } from "./reveal";

const quotes = [
  {
    text: "La tarta de chocolate ya es tradición en casa. Se acaba antes del postre.",
    author: "Diego S.",
    order: "Tarta de chocolate",
  },
  {
    text: "La mesa dulce del bautizo fue el centro de todas las fotos. Todo se veía cuidado.",
    author: "Ana P.",
    order: "Mesa dulce para evento",
  },
];

export function Testimonials() {
  return (
    <section className="bg-cream-2/70">
      <div className="wrap grid gap-12 py-20 lg:grid-cols-12 lg:py-24">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-3 text-clay-deep">
            <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
            Voces de la mesa
          </p>

          <figure className="mt-7">
            <blockquote className="text-balance font-display text-[clamp(1.65rem,2.6vw,2.3rem)] font-medium leading-[1.22] tracking-[-0.02em]">
              “Pedí la caja celebración para el cumpleaños de mi mamá. Llegó
              impecable y se veía mejor que en las fotos.”
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-clay/15 font-display text-base text-clay-deep"
              >
                M
              </span>
              <span>
                <span className="block text-sm font-semibold">Mariana R.</span>
                <span className="block text-xs text-cacao-3">
                  Caja celebración / Miraflores
                </span>
              </span>
            </figcaption>
          </figure>
        </Reveal>

        <Reveal
          className="lg:col-span-6 lg:col-start-7 lg:pl-4"
          delay={120}
        >
          {quotes.map((quote) => (
            <figure
              className="border-t border-line py-7 last:pb-0"
              key={quote.author}
            >
              <blockquote className="font-display text-xl leading-snug">
                “{quote.text}”
              </blockquote>
              <figcaption className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-cacao-3">
                {quote.author} / {quote.order}
              </figcaption>
            </figure>
          ))}
          <p className="mt-8 text-xs leading-relaxed text-cacao-3">
            Comentarios de clientes de encargos recientes.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
