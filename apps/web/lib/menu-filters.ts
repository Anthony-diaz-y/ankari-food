import {
  occasionName,
  priceRanges,
  type CategoryId,
  type Occasion,
  type OccasionId,
  type PriceRangeId,
  type Product,
  type SortId,
} from "./catalog";

export type CategoryFilter = "todo" | CategoryId;
export type PriceFilter = "todos" | PriceRangeId;
export type OccasionFilter = "todas" | OccasionId;

export type MenuFilters = {
  category: CategoryFilter;
  price: PriceFilter;
  occasion: OccasionFilter;
  sort: SortId;
  /** Already normalized with `normalizeText`. */
  query: string;
};

export const defaultFilters: MenuFilters = {
  category: "todo",
  price: "todos",
  occasion: "todas",
  sort: "recomendados",
  query: "",
};

/** Lowercase and strip accents so "tarta" matches "Tárta". */
export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");
}

export function filterAndSortProducts(
  products: readonly Product[],
  occasions: readonly Occasion[],
  filters: MenuFilters,
): Product[] {
  const { category, price, occasion, sort, query } = filters;
  const range = priceRanges.find((option) => option.id === price);

  const list = products.filter((product) => {
    if (category !== "todo" && product.category !== category) return false;

    if (range && (product.price < range.min || product.price >= range.max)) {
      return false;
    }

    if (occasion !== "todas" && !product.occasions.includes(occasion)) {
      return false;
    }

    if (!query) return true;

    return normalizeText(
      [
        product.name,
        product.description,
        product.detail,
        product.unit,
        category,
        ...product.occasions.map((id) => occasionName(occasions, id)),
      ].join(" "),
    ).includes(query);
  });

  switch (sort) {
    case "precio-asc":
      return list.sort((a, b) => a.price - b.price);
    case "precio-desc":
      return list.sort((a, b) => b.price - a.price);
    case "nombre":
      return list.sort((a, b) => a.name.localeCompare(b.name, "es"));
    default:
      return list.sort(
        (a, b) => Number(Boolean(b.favorite)) - Number(Boolean(a.favorite)),
      );
  }
}
