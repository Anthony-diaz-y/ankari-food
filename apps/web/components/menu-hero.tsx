"use client";

import Image from "next/image";
import type { ComponentType } from "react";
import { useEffect, useState } from "react";
import type { Category } from "@/lib/catalog";
import { site } from "@/lib/site";
import {
  ArrowUpRight,
  BowlIcon,
  ClockIcon,
  GiftIcon,
  PauseIcon,
  PinIcon,
  PlayIcon,
  SparkIcon,
  TartIcon,
} from "./icons";

const INTERVAL = 5000;

const categoryIcons: Record<
  Category["id"],
  ComponentType<{ className?: string }>
> = {
  comidas: BowlIcon,
  postres: TartIcon,
  arreglos: GiftIcon,
};

export function MenuHero({ categories }: { categories: Category[] }) {
  const count = categories.length;
  const [index, setIndex] = useState(0);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [pageHidden, setPageHidden] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const active = categories[index];
  const autoplay = !manuallyPaused && !pageHidden && count > 1;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(query.matches);

    update();
    query.addEventListener("change", update);

    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const update = () => setPageHidden(document.hidden);

    update();
    document.addEventListener("visibilitychange", update);

    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (!autoplay) return;

    const id = window.setTimeout(
      () => setIndex((current) => (current + 1) % count),
      INTERVAL,
    );

    return () => window.clearTimeout(id);
  }, [autoplay, index, count]);

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-10">
      <div className="lg:col-span-5">
        <p className="eyebrow flex items-center gap-2.5 text-clay-deep">
          <SparkIcon className="spark-spin h-4 w-4 text-clay" />
          Hecho por encargo
        </p>

        <h1 className="mt-5 max-w-[11ch] text-balance font-display text-[clamp(2.8rem,6.4vw,5.2rem)] font-medium leading-[0.92] tracking-[-0.04em]">
          Comidas, postres y{" "}
          <span className="italic text-clay-deep">arreglos</span>.
        </h1>

        <p className="mt-5 max-w-[36ch] text-pretty text-sm leading-[1.8] text-cacao-2 sm:text-[0.95rem]">
          Platos para compartir, dulces de casa y regalos con detalle. Elige una
          categoría y mira lo que se puede pedir hoy.
        </p>

        <div
          aria-label="Elegir categoría"
          className="mt-7 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
          role="group"
        >
          {categories.map((category, tab) => {
            const Icon = categoryIcons[category.id];
            const isActive = tab === index;

            return (
              <button
                aria-pressed={isActive}
                className={`group relative flex items-center justify-center overflow-hidden rounded-full border px-3 py-2.5 transition-colors duration-200 sm:px-4 ${
                  isActive
                    ? "border-cacao bg-cacao text-cream"
                    : "border-line bg-cream/50 text-cacao-2 hover:border-clay/40 hover:bg-cream hover:text-cacao"
                }`}
                key={category.id}
                onClick={() => setIndex(tab)}
                type="button"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={isActive ? "icon-pop flex" : "flex"}
                    key={`${index}-${category.id}`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-honey" : "text-clay"
                      }`}
                    />
                  </span>
                  <span className="text-[0.64rem] font-semibold uppercase tracking-[0.14em]">
                    {category.name}
                  </span>
                </span>

                {isActive && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-honey"
                    key={`fill-${index}`}
                    style={
                      reduceMotion
                        ? { transform: "scaleX(1)" }
                        : {
                            animation: `carousel-progress ${INTERVAL}ms linear forwards`,
                            animationPlayState: autoplay
                              ? "running"
                              : "paused",
                          }
                    }
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-cacao-3">
          <span className="flex items-center gap-2">
            <ClockIcon className="h-3.5 w-3.5 text-clay" />
            Anticipación {site.leadTimeShort}
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-line" />
          <span className="flex items-center gap-2">
            <PinIcon className="h-3.5 w-3.5 text-clay" />
            Lima
          </span>
        </p>
      </div>

      <div className="lg:col-span-6 lg:col-start-7">
        <div className="relative mx-auto w-full max-w-[30rem]">
          <div
            aria-hidden="true"
            className="absolute -inset-x-3 -top-3 bottom-3 -z-10 rounded-t-[16rem] rounded-b-[2.25rem] border border-clay/30"
          />

          <div
            aria-label="Categorías del menú"
            aria-roledescription="carrusel"
            className="relative"
            role="group"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[15rem] rounded-b-[2rem] bg-cream-2 shadow-[0_36px_70px_-46px_oklch(0.25_0.04_45/0.65)]">
              {categories.map((category, slide) => (
                <div
                  aria-hidden={slide !== index}
                  aria-label={`${slide + 1} de ${count}: ${category.name}`}
                  aria-roledescription="diapositiva"
                  className={`absolute inset-0 ${
                    reduceMotion
                      ? "transition-opacity duration-700"
                      : `transition-[opacity,transform] duration-[1100ms] ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                          slide === index ? "scale-100" : "scale-[1.07]"
                        }`
                  } ${slide === index ? "opacity-100" : "opacity-0"}`}
                  key={category.id}
                  role="group"
                >
                  <Image
                    alt={`${category.name}: ${category.description}`}
                    className="object-cover"
                    fill
                    priority={slide === 0}
                    sizes="(min-width: 1024px) 42vw, 92vw"
                    src={category.image}
                  />
                </div>
              ))}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-cacao via-cacao/45 to-transparent"
              />

              <button
                aria-label={
                  manuallyPaused ? "Reanudar el carrusel" : "Pausar el carrusel"
                }
                aria-pressed={manuallyPaused}
                className="absolute bottom-6 right-6 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-cream/35 bg-cacao/35 text-cream backdrop-blur-md transition-colors duration-200 hover:bg-cacao/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
                onClick={() => setManuallyPaused((paused) => !paused)}
                type="button"
              >
                {manuallyPaused ? (
                  <PlayIcon className="h-4 w-4" />
                ) : (
                  <PauseIcon className="h-4 w-4" />
                )}
              </button>

              <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-7">
                <div className="rise" key={index}>
                  <p className="text-[0.6rem] font-semibold uppercase tracking-[0.22em] text-cream/70">
                    <span className="text-cream">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {" / "}
                    {String(count).padStart(2, "0")}
                  </p>
                  <p className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.6rem)] leading-[0.95] tracking-[-0.02em] text-cream">
                    {active.name}
                  </p>
                  <p className="mt-2 max-w-[26ch] text-sm leading-relaxed text-cream/80">
                    {active.description}
                  </p>
                  <a
                    className="mt-4 inline-flex items-center gap-2 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-cream underline-offset-4 transition-opacity hover:opacity-80"
                    href={`#${active.id}`}
                  >
                    Ver opciones
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
