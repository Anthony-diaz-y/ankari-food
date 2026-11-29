import Image from "next/image";
import { Reveal } from "./reveal";

const stats = [
  { value: "100%", label: "Hecho a mano" },
  { value: "3–48 h", label: "De anticipación" },
  { value: "6+", label: "Años en la cocina" },
];

export function Story() {
  return (
    <section
      className="relative overflow-hidden bg-cacao text-cream"
      id="nosotros"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_8%,oklch(0.62_0.08_50/0.45),transparent_55%)]"
      />

      <div className="wrap relative grid gap-16 py-20 lg:grid-cols-12 lg:gap-12 lg:py-28">
        <Reveal className="relative lg:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            <Image
              alt="Tabla de madera con aguacate, jitomate, huevo, champiñones y hierbas frescas"
              className="object-cover"
              fill
              sizes="(min-width: 1024px) 36vw, 92vw"
              src="/images/story.jpg"
            />
          </div>

          <div className="absolute -bottom-8 right-4 w-40 overflow-hidden rounded-xl border-4 border-cacao sm:w-52">
            <div className="relative aspect-square">
              <Image
                alt="Galletas de chocolate recién horneadas"
                className="object-cover"
                fill
                sizes="208px"
                src="/images/galletas.jpg"
              />
            </div>
          </div>

          <span className="chip absolute left-4 top-4 bg-cacao/70 text-cream backdrop-blur-sm">
            Desde 2019
          </span>
        </Reveal>

        <Reveal
          className="flex flex-col justify-center lg:col-span-6 lg:col-start-7"
          delay={120}
        >
          <p className="eyebrow flex items-center gap-3 text-honey">
            <span aria-hidden="true" className="h-px w-8 bg-honey/60" />
            Nosotros
          </p>

          <h2 className="mt-5 max-w-[18ch] text-balance font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-medium leading-[1.05] tracking-[-0.03em]">
            Una cocina pequeña, con recetas que se quedaron.
          </h2>

          <div className="mt-6 max-w-[52ch] space-y-4 text-pretty text-sm leading-[1.8] text-cream/75 sm:text-[0.95rem]">
            <p>
              Ankari empezó con una tarta de cumpleaños y una cocina prestada. La
              idea era sencilla: cocinar como en casa, pero con el cuidado de un
              taller. Con los años llegaron los encargos, las mesas dulces y las
              cajas que viajan a otras mesas.
            </p>
            <p>
              Trabajamos con fruta de temporada, mantequilla de verdad y recetas
              que se afinan con cada pedido. No hacemos todo. Hacemos lo que
              sabemos hacer bien.
            </p>
          </div>

          <blockquote className="mt-8 border-l border-honey/50 pl-5">
            <p className="font-display text-xl italic leading-snug text-honey">
              “Cocinar para alguien es una forma de decirle que lo pensaste.”
            </p>
            <footer className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-cream/50">
              Ankari, en la cocina
            </footer>
          </blockquote>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-cream/15 pt-6">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dt className="font-display text-2xl leading-none text-honey sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-2 text-[0.6rem] font-semibold uppercase leading-snug tracking-[0.14em] text-cream/55">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
