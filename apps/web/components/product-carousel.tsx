"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

type ProductCarouselProps = {
  images: string[];
  alt: string;
  sizes: string;
};

export function ProductCarousel({ images, alt, sizes }: ProductCarouselProps) {
  const [index, setIndex] = useState(0);
  const startX = useRef<number | null>(null);
  const count = images.length;

  const go = (next: number) => setIndex((next + count) % count);
  const move = (delta: number) => go(index + delta);

  return (
    <div
      aria-label={alt}
      aria-roledescription="carrusel"
      className="group/carousel relative aspect-[4/5] select-none overflow-hidden rounded-[1.4rem] bg-cream-2"
      onPointerCancel={() => {
        startX.current = null;
      }}
      onPointerDown={(event) => {
        startX.current = event.clientX;
      }}
      onPointerLeave={() => {
        startX.current = null;
      }}
      onPointerUp={(event) => {
        if (startX.current === null) return;
        const delta = event.clientX - startX.current;
        startX.current = null;
        if (Math.abs(delta) > 36) move(delta < 0 ? 1 : -1);
      }}
      role="group"
      style={{ touchAction: "pan-y" }}
    >
      <div
        className="flex h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {images.map((src, i) => (
          <div
            aria-label={`${i + 1} de ${count}`}
            aria-roledescription="diapositiva"
            className="relative h-full w-full shrink-0"
            key={`${src}-${i}`}
            role="group"
          >
            <Image
              alt={i === 0 ? alt : `${alt} (vista ${i + 1})`}
              className="object-cover transition-transform duration-700 ease-out group-hover/carousel:scale-[1.03] motion-reduce:transition-none"
              draggable={false}
              fill
              sizes={sizes}
              src={src}
            />
          </div>
        ))}
      </div>

      {count > 1 ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-cacao/45 via-cacao/10 to-transparent"
          />

          <button
            aria-label="Imagen anterior"
            className="absolute left-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/85 text-cacao shadow-sm backdrop-blur-sm transition-opacity duration-200 hover:bg-cream sm:flex sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:group-focus-within/carousel:opacity-100"
            onClick={() => move(-1)}
            type="button"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </button>

          <button
            aria-label="Imagen siguiente"
            className="absolute right-2 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/85 text-cacao shadow-sm backdrop-blur-sm transition-opacity duration-200 hover:bg-cream sm:flex sm:opacity-0 sm:group-hover/carousel:opacity-100 sm:group-focus-within/carousel:opacity-100"
            onClick={() => move(1)}
            type="button"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </button>

          <div className="absolute inset-x-0 bottom-1 z-20 flex items-center justify-center">
            {images.map((_, i) => (
              <button
                aria-label={`Ir a la imagen ${i + 1}`}
                aria-pressed={i === index}
                className="group/dot flex h-11 w-7 items-center justify-center"
                key={i}
                onClick={() => go(i)}
                type="button"
              >
                <span
                  className={`h-1.5 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                    i === index
                      ? "w-5 bg-cream"
                      : "w-1.5 bg-cream/60 group-hover/dot:bg-cream/90"
                  }`}
                />
              </button>
            ))}
          </div>

          <span aria-live="polite" className="sr-only">
            Imagen {index + 1} de {count}
          </span>
        </>
      ) : null}
    </div>
  );
}
