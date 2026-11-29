import Link from "next/link";
import {
  discountPercent,
  formatPrice,
  type Product,
} from "@/lib/catalog";
import { whatsappLink } from "@/lib/site";
import { WhatsappIcon } from "./icons";
import { ProductCarousel } from "./product-carousel";

type ProductCardProps = {
  index?: number;
  product: Product;
  sizes?: string;
};

const defaultSizes =
  "(min-width: 1280px) 22vw, (min-width: 1024px) 29vw, (min-width: 640px) 44vw, 46vw";

export function ProductCard({
  index = 0,
  product,
  sizes = defaultSizes,
}: ProductCardProps) {
  const discount = discountPercent(product);
  const href = `/menu/${product.slug}`;

  return (
    <article
      className="card-enter group/card flex flex-col"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="relative">
        <ProductCarousel
          alt={`${product.name}, ${product.description.toLowerCase()}`}
          images={product.images}
          sizes={sizes}
        />

        <Link
          aria-label={`Ver detalle de ${product.name}`}
          className="absolute inset-0 z-10 rounded-[1.4rem]"
          href={href}
        />

        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3">
          {discount > 0 ? (
            <span className="chip bg-clay text-cream shadow-[0_6px_14px_-10px_oklch(0.25_0.04_45/0.9)]">
              -{discount}%
            </span>
          ) : (
            <span />
          )}
          {product.favorite ? (
            <span className="chip bg-cream/90 text-cacao backdrop-blur-sm">
              Favorito
            </span>
          ) : null}
        </div>

        <a
          aria-label={`Pedir ${product.name} por WhatsApp`}
          className="absolute bottom-3 right-3 z-30 hidden h-10 w-10 items-center justify-center rounded-full bg-cream/95 text-cacao shadow-[0_10px_20px_-14px_oklch(0.25_0.04_45/0.9)] transition-all duration-200 ease-out hover:bg-cacao hover:text-cream sm:translate-y-1 sm:opacity-0 sm:group-hover/card:translate-y-0 sm:group-hover/card:opacity-100 sm:group-focus-within/card:translate-y-0 sm:group-focus-within/card:opacity-100 lg:flex"
          href={whatsappLink(
            `Hola Ankari, me interesa ${product.name}. ¿Está disponible?`,
          )}
          rel="noreferrer"
          target="_blank"
        >
          <WhatsappIcon className="h-4 w-4" />
        </a>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col">
        <h3 className="line-clamp-2 min-h-[2.6rem] font-display text-[1.0625rem] leading-[1.22] tracking-[-0.01em] sm:text-[1.18rem]">
          <Link
            className="transition-colors duration-200 hover:text-clay-deep"
            href={href}
          >
            {product.name}
          </Link>
        </h3>

        <p className="mt-1.5 truncate text-[0.6rem] font-semibold uppercase leading-relaxed tracking-[0.13em] text-cacao-3">
          {product.unit}
        </p>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[0.9375rem] font-semibold tabular-nums text-clay-deep">
            {formatPrice(product.price)}
          </span>
          {product.comparePrice ? (
            <span className="text-xs tabular-nums text-cacao-3 line-through">
              {formatPrice(product.comparePrice)}
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
