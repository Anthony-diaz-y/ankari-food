import { site } from "@/lib/site";
import { Reveal } from "./reveal";

const steps = [
  {
    title: "Elige o imagina",
    description:
      "Explora el menú o escríbenos con una idea. Te ayudamos a aterrizarla.",
  },
  {
    title: "Confirma tu pedido",
    description: "Acordamos sabor, tamaño, fecha y entrega por WhatsApp.",
  },
  {
    title: "Recibe y comparte",
    description: "Preparamos todo el mismo día. Tú solo pones la mesa.",
  },
];

export function Process() {
  return (
    <section className="border-b border-line/70" id="como-pedir">
      <div className="wrap py-20 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-7">
            <p className="eyebrow flex items-center gap-3 text-clay-deep">
              <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
              Cómo pedir
            </p>
            <h2 className="mt-5 max-w-[15ch] text-balance font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-medium leading-[1.04] tracking-[-0.03em]">
              Pedir es fácil. Complicado es elegir.
            </h2>
          </Reveal>
          <Reveal
            className="max-w-[40ch] lg:col-span-4 lg:col-start-9"
            delay={90}
          >
            <p className="text-pretty text-sm leading-[1.75] text-cacao-3">
              Cada pedido se prepara desde cero. La anticipación es de{" "}
              {site.leadTime}, así tenemos tiempo de conseguir lo mejor de la
              temporada.
            </p>
          </Reveal>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <li className="relative border-t border-line pt-6" key={step.title}>
              <Reveal delay={index * 90}>
                <span
                  aria-hidden="true"
                  className="font-display text-[2.6rem] font-light leading-none text-clay/35"
                >
                  0{index + 1}
                </span>
                <h3 className="mt-4 font-display text-2xl leading-tight">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-[30ch] text-sm leading-relaxed text-cacao-3">
                  {step.description}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>

        <p className="mt-12 inline-flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-line bg-cream-2 px-5 py-3 text-xs text-cacao-2">
          <span className="font-semibold text-cacao">Pedidos por encargo</span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-line sm:block"
          />
          <span>{site.hours}</span>
          <span
            aria-hidden="true"
            className="hidden h-3 w-px bg-line sm:block"
          />
          <span>{site.delivery}</span>
        </p>
      </div>
    </section>
  );
}
