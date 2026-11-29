import { describe, expect, it } from "vitest";
import { fallbackOccasions, fallbackProducts } from "./fallback-catalog";
import {
  defaultFilters,
  filterAndSortProducts,
  normalizeText,
  type MenuFilters,
} from "./menu-filters";

const run = (overrides: Partial<MenuFilters> = {}) =>
  filterAndSortProducts(fallbackProducts, fallbackOccasions, {
    ...defaultFilters,
    ...overrides,
  });

const slugs = (list: { slug: string }[]) => list.map((p) => p.slug);

describe("normalizeText", () => {
  it("lowercases and strips accents", () => {
    expect(normalizeText("Cumpleaños Ñandú ÁÉÍ")).toBe("cumpleanos nandu aei");
  });
});

describe("filterAndSortProducts", () => {
  it("returns every product with default filters", () => {
    expect(run()).toHaveLength(fallbackProducts.length);
  });

  it("does not mutate the input list", () => {
    const before = slugs(fallbackProducts);
    run({ sort: "precio-desc" });
    expect(slugs(fallbackProducts)).toEqual(before);
  });

  it("filters by category", () => {
    const result = run({ category: "postres" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.category === "postres")).toBe(true);
  });

  it("filters by price range (min inclusive, max exclusive)", () => {
    const result = run({ price: "150-300" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.price >= 150 && p.price < 300)).toBe(true);
  });

  it("filters by occasion", () => {
    const result = run({ occasion: "regalo" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.occasions.includes("regalo"))).toBe(true);
  });

  it("searches ignoring case and accents", () => {
    const plain = run({ query: normalizeText("TARTA") });
    const accented = run({ query: normalizeText("Tártá") });
    expect(plain.length).toBeGreaterThan(0);
    expect(slugs(accented)).toEqual(slugs(plain));
  });

  it("matches occasion names in the search", () => {
    const result = run({ query: normalizeText("cumpleaños") });
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((p) => p.occasions.includes("cumpleanos"))).toBe(true);
  });

  it("sorts by price ascending and descending", () => {
    const asc = run({ sort: "precio-asc" }).map((p) => p.price);
    const desc = run({ sort: "precio-desc" }).map((p) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it("sorts by name using Spanish collation", () => {
    const names = run({ sort: "nombre" }).map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
  });

  it("puts favorites first when sorting by recommended", () => {
    const result = run({ sort: "recomendados" });
    const firstNonFavorite = result.findIndex((p) => !p.favorite);
    expect(result.slice(firstNonFavorite).some((p) => p.favorite)).toBe(false);
  });

  it("combines category, price and query filters", () => {
    const result = run({
      category: "postres",
      price: "hasta-150",
      query: normalizeText("galletas"),
    });
    expect(
      result.every(
        (p) =>
          p.category === "postres" &&
          p.price < 150 &&
          normalizeText(`${p.name} ${p.description} ${p.detail}`).includes(
            "galletas",
          ),
      ),
    ).toBe(true);
  });

  it("returns an empty list when nothing matches", () => {
    expect(run({ query: "zzzz-no-existe" })).toEqual([]);
    expect(
      run({ category: "arreglos", price: "450-mas", query: "pollo" }),
    ).toEqual([]);
  });
});
