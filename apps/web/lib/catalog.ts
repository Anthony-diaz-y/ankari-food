import type {
  Category,
  CategoryId,
  Occasion,
  OccasionId,
  Product,
} from "@ankari/contracts";

export type { Category, CategoryId, Occasion, OccasionId, Product };

export const priceRanges = [
  { id: "hasta-150", name: "Hasta S/ 150", min: 0, max: 150 },
  { id: "150-300", name: "S/ 150 – 300", min: 150, max: 300 },
  { id: "300-450", name: "S/ 300 – 450", min: 300, max: 450 },
  { id: "450-mas", name: "Más de S/ 450", min: 450, max: Infinity },
] as const;

export type PriceRangeId = (typeof priceRanges)[number]["id"];

export const sortOptions = [
  { id: "recomendados", name: "Recomendados" },
  { id: "precio-asc", name: "Precio: menor a mayor" },
  { id: "precio-desc", name: "Precio: mayor a menor" },
  { id: "nombre", name: "Nombre: A – Z" },
] as const;

export type SortId = (typeof sortOptions)[number]["id"];

export function categoryName(categories: readonly Category[], id: CategoryId) {
  return categories.find((category) => category.id === id)?.name ?? "";
}

export function occasionName(occasions: readonly Occasion[], id: OccasionId) {
  return occasions.find((occasion) => occasion.id === id)?.name ?? "";
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function discountPercent(product: Product) {
  if (!product.comparePrice || product.comparePrice <= product.price) {
    return 0;
  }

  return Math.round((1 - product.price / product.comparePrice) * 100);
}

export function getRelatedProducts(
  products: readonly Product[],
  product: Product,
  limit = 4,
) {
  const sameCategory = products.filter(
    (item) => item.id !== product.id && item.category === product.category,
  );

  const rest = products.filter(
    (item) => item.id !== product.id && item.category !== product.category,
  );

  return [...sameCategory, ...rest].slice(0, limit);
}
