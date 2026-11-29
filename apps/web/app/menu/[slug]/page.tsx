import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderCta } from "@/components/order-cta";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductTabs } from "@/components/product-tabs";
import {
  CheckIcon,
  ClockIcon,
  PinIcon,
  TruckIcon,
  WhatsappIcon,
} from "@/components/icons";
import { OrderRequestForm } from "@/components/order-request-form";
import {
  categoryName,
  discountPercent,
  formatPrice,
  getRelatedProducts,
  occasionName,
} from "@/lib/catalog";
import {
  getCategories,
  getOccasions,
  getProduct,
  getProducts,
} from "@/lib/data";
import { site, whatsappLink } from "@/lib/site";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

// El catálogo es pequeño y se cachea: la ruta puede bloquear en lugar de
// requerir un shell instantáneo con Suspense.
export const instant = false;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: "Pieza no encontrada" };
  }

  return {
    title: product.name,
    description: product.description,
    alternates: { canonical: `/menu/${product.slug}` },
    openGraph: {
      title: `${product.name} | ${site.name}`,
      description: product.description,
      type: "website",
      url: `/menu/${product.slug}`,
      images: [{ alt: product.name, url: product.images[0] }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | ${site.name}`,
      description: product.description,
      images: [product.images[0]],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, products, categories, occasions] = await Promise.all([
    getProduct(slug),
    getProducts(),
    getCategories(),
    getOccasions(),
  ]);

  if (!product) {
    notFound();
  }

  const discount = discountPercent(product);
  const related = getRelatedProducts(products, product, 4);
  const href = whatsappLink(
    `Hola Ankari, me interesa ${product.name} (${formatPrice(product.price)}). ¿Está disponible?`,
  );

  return (
    <>
      <nav
        aria-label="Migas de pan"
        className="wrap flex flex-wrap items-center gap-2 pt-7 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-cacao-3"
      >
        <Link className="transition-colors hover:text-cacao" href="/">
          Inicio
        </Link>
        <span aria-hidden="true">/</span>
        <Link className="transition-colors hover:text-cacao" href="/menu">
          Menú
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          className="transition-colors hover:text-cacao"
          href={`/menu#${product.category}`}
        >
          {categoryName(categories, product.category)}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="text-cacao">
          {product.name}
        </span>
      </nav>

      <section className="wrap pb-14 pt-6 lg:pb-20 lg:pt-9">
        <div className="grid gap-9 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <ProductGallery
              alt={`${product.name}, ${product.description.toLowerCase()}`}
              images={product.images}
            />
          </div>

          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip border border-cacao/15 text-cacao-2">
                {categoryName(categories, product.category)}
              </span>
              {discount > 0 ? (
                <span className="chip bg-clay text-cream">-{discount}%</span>
              ) : null}
              {product.favorite ? (
                <span className="chip bg-cream-2 text-clay-deep">Favorito</span>
              ) : null}
            </div>

            <h1 className="mt-4 text-balance font-display text-[clamp(2rem,3.8vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.03em]">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-[1.6rem] font-semibold leading-none tabular-nums text-clay-deep">
                {formatPrice(product.price)}
              </span>
              {product.comparePrice ? (
                <span className="text-base tabular-nums text-cacao-3 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
              ) : null}
            </div>

            <p className="mt-2 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-cacao-3">
              {product.unit} · Anticipación {site.leadTimeShort}
            </p>

            <p className="mt-5 max-w-[46ch] text-pretty text-sm leading-[1.8] text-cacao-2">
              {product.description}
            </p>

            <div className="mt-7 flex flex-col gap-2.5">
              <a
                className="btn btn-primary w-full"
                href={href}
                rel="noreferrer"
                target="_blank"
              >
                <WhatsappIcon className="h-4 w-4" />
                Pedir por WhatsApp
              </a>
              <Link className="btn btn-outline w-full" href="/menu">
                Seguir explorando el menú
              </Link>
            </div>

            <div className="mt-6">
              <OrderRequestForm
                productName={product.name}
                productSlug={product.slug}
              />
            </div>

            <ul className="mt-7 grid gap-3 border-y border-line py-5 text-[0.8125rem] text-cacao-2">
              <li className="flex items-center gap-3">
                <ClockIcon className="h-4 w-4 shrink-0 text-clay-deep" />
                {site.leadTime}
              </li>
              <li className="flex items-center gap-3">
                <TruckIcon className="h-4 w-4 shrink-0 text-clay-deep" />
                {site.delivery}
              </li>
              <li className="flex items-center gap-3">
                <PinIcon className="h-4 w-4 shrink-0 text-clay-deep" />
                {site.city} · {site.hours}
              </li>
              <li className="flex items-center gap-3">
                <CheckIcon className="h-4 w-4 shrink-0 text-clay-deep" />
                Dedicatoria y empaque de regalo incluidos
              </li>
            </ul>

            <p className="mt-4 text-xs leading-relaxed text-cacao-3">
              Las imágenes son referenciales. Los precios pueden variar según
              temporada y tamaño del pedido; confirmamos todo por WhatsApp.
            </p>
          </div>
        </div>

        <ProductTabs
          detail={product.detail}
          includes={product.includes}
          notes={product.notes}
          occasions={product.occasions.map((id) => occasionName(occasions, id))}
          unit={product.unit}
        />
      </section>

      <section className="border-t border-line/70">
        <div className="wrap py-14 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow flex items-center gap-3 text-clay-deep">
                <span aria-hidden="true" className="h-px w-8 bg-clay/60" />
                Sigue explorando
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium leading-tight tracking-[-0.02em]">
                También te puede gustar
              </h2>
            </div>
            <Link
              className="text-xs font-semibold text-clay-deep underline decoration-clay/30 underline-offset-4 transition-colors hover:decoration-clay"
              href="/menu"
            >
              Ver todo el menú
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 lg:grid-cols-4">
            {related.map((item, index) => (
              <ProductCard index={index} key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      <OrderCta />
    </>
  );
}
