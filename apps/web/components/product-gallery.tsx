"use client";

import { useState } from "react";
import Image from "next/image";

type ProductGalleryProps = {
  alt: string;
  images: string[];
};

export function ProductGallery({ alt, images }: ProductGalleryProps) {
  const [index, setIndex] = useState(0);
  const safeIndex = Math.min(index, images.length - 1);

  return (
    <div className="flex flex-col gap-3 sm:flex-row-reverse sm:items-start sm:gap-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.6rem] bg-cream-2 sm:min-w-0 sm:flex-1">
        {images.map((src, i) => (
          <Image
            alt={i === 0 ? alt : `${alt} (vista ${i + 1})`}
            className={`object-cover transition-all duration-500 ease-out ${
              i === safeIndex
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-[1.02] opacity-0"
            }`}
            draggable={false}
            fill
            key={`${src}-${i}`}
            priority={i === 0}
            sizes="(min-width: 1024px) 56vw, 92vw"
            src={src}
          />
        ))}

        {images.length > 1 ? (
          <span className="chip absolute left-4 top-4 bg-cream/90 text-cacao backdrop-blur-sm">
            {safeIndex + 1} / {images.length}
          </span>
        ) : null}
      </div>

      {images.length > 1 ? (
        <div
          aria-label="Vistas del producto"
          className="scrollbar-none flex gap-2 overflow-x-auto pb-1 sm:w-[5.25rem] sm:flex-col sm:overflow-visible sm:pb-0"
          role="group"
        >
          {images.map((src, i) => (
            <button
              aria-label={`Ver vista ${i + 1}`}
              aria-pressed={i === safeIndex}
              className={`relative aspect-square w-[4.25rem] shrink-0 overflow-hidden rounded-xl border-2 bg-cream-2 transition-all duration-200 sm:w-full ${
                i === safeIndex
                  ? "border-clay"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
              key={`${src}-thumb-${i}`}
              onClick={() => setIndex(i)}
              type="button"
            >
              <Image
                alt=""
                className="object-cover"
                fill
                sizes="96px"
                src={src}
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
