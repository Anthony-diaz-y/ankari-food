"use client";

import { useDeferredValue, useEffect, useMemo, useState } from "react";
import {
  categories,
  occasionName,
  occasions,
  priceRanges,
  products,
  sortOptions,
  type CategoryId,
  type OccasionId,
  type PriceRangeId,
  type SortId,
} from "@/lib/catalog";
import { orderLink } from "@/lib/site";
import { ArrowUpRight, CloseIcon, SearchIcon } from "./icons";
import { FilterSelect } from "./filter-select";
import { ProductCard } from "./product-card";

type CategoryFilter = "todo" | CategoryId;
type PriceFilter = "todos" | PriceRangeId;
type OccasionFilter = "todas" | OccasionId;

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es");

const isCategory = (value: string): value is CategoryId =>
  categories.some((category) => category.id === value);

const isSort = (value: string): value is SortId =>
  sortOptions.some((option) => option.id === value);

export function MenuExplorer() {
  const [category, setCategory] = useState<CategoryFilter>("todo");
  const [price, setPrice] = useState<PriceFilter>("todos");
  const [occasion, setOccasion] = useState<OccasionFilter>("todas");
  const [sort, setSort] = useState<SortId>("recomendados");
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalize(deferredQuery.trim());

  const applyCategory = (next: CategoryFilter) => {
    setCategory(next);

    if (typeof window === "undefined") return;
    const nextHash = next === "todo" ? "" : `#${next}`;
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}${nextHash}`,
    );
  };

  useEffect(() => {
    let frame = 0;

    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (!isCategory(hash)) return;

      frame = window.requestAnimationFrame(() => {
        setCategory(hash);
        const target = document.getElementById("explorar");
        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        target?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    };

    applyHash();
    window.addEventListener("hashchange", applyHash);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", applyHash);
    };
  }, []);

  const visibleProducts = useMemo(() => {
    const range = priceRanges.find((option) => option.id === price);

    const list = products.filter((product) => {
      if (category !== "todo" && product.category !== category) return false;

      if (range && (product.price < range.min || product.price >= range.max)) {
        return false;
      }

      if (occasion !== "todas" && !product.occasions.includes(occasion)) {
        return false;
      }

      if (!normalizedQuery) return true;

      return normalize(
        [
          product.name,
          product.description,
          product.detail,
          product.unit,
          category,
          ...product.occasions.map(occasionName),
        ].join(" "),
      ).includes(normalizedQuery);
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
  }, [category, normalizedQuery, occasion, price, sort]);

  const activeChips: { label: string; onRemove: () => void }[] = [];

  if (category !== "todo") {
    activeChips.push({
      label: categories.find((item) => item.id === category)?.name ?? "",
      onRemove: () => applyCategory("todo"),
    });
  }

  if (price !== "todos") {
    activeChips.push({
      label: priceRanges.find((item) => item.id === price)?.name ?? "",
      onRemove: () => setPrice("todos"),
    });
  }

  if (occasion !== "todas") {
    activeChips.push({
      label: occasionName(occasion),
      onRemove: () => setOccasion("todas"),
    });
  }

  if (query.trim()) {
    activeChips.push({
      label: `“${query.trim()}”`,
      onRemove: () => setQuery(""),
    });
  }

  const clearFilters = () => {
    setQuery("");
    setPrice("todos");
    setOccasion("todas");
    setSort("recomendados");
    applyCategory("todo");
  };

  const resultLabel = normalizedQuery
    ? `para “${deferredQuery.trim()}”`
    : "en el menú";

  return (
    <section className="scroll-mt-24" id="explorar">
      <div className="border-b border-line/70 bg-cream/95 backdrop-blur-md lg:sticky lg:top-[4.75rem] lg:z-40">
        <div className="wrap py-3.5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="grid grid-cols-2 items-end gap-x-3 gap-y-3 sm:flex sm:flex-wrap sm:items-end">
              <div className="col-span-2 sm:w-[13.5rem]">
                <SearchField
                  onChange={setQuery}
                  onClear={() => setQuery("")}
                  value={query}
                />
              </div>

              <div className="hidden sm:block">
                <FilterSelect
                  active={category !== "todo"}
                  className="w-full sm:w-[11.5rem]"
                  label="Categoría"
                  onChange={(value) =>
                    applyCategory(
                      value === "todo" ? "todo" : (value as CategoryId),
                    )
                  }
                  options={[
                    {
                      value: "todo",
                      label: "Todo el menú",
                      count: products.length,
                    },
                    ...categories.map((item) => ({
                      value: item.id,
                      label: item.name,
                      count: products.filter(
                        (product) => product.category === item.id,
                      ).length,
                    })),
                  ]}
                  value={category}
                />
              </div>

              <FilterSelect
                active={price !== "todos"}
                className="w-full sm:w-[10.5rem]"
                label="Precio"
                onChange={(value) => setPrice(value as PriceFilter)}
                options={[
                  { value: "todos", label: "Todos" },
                  ...priceRanges.map((item) => ({
                    value: item.id,
                    label: item.name,
                  })),
                ]}
                value={price}
              />

              <FilterSelect
                active={occasion !== "todas"}
                className="w-full sm:w-[11.5rem]"
                label="Ocasión"
                onChange={(value) => setOccasion(value as OccasionFilter)}
                options={[
                  { value: "todas", label: "Todas" },
                  ...occasions.map((item) => ({
                    value: item.id,
                    label: item.name,
                  })),
                ]}
                value={occasion}
              />
            </div>

            <div className="flex items-end gap-3">
              <FilterSelect
                active={sort !== "recomendados"}
                className="w-full sm:w-[13.5rem]"
                label="Ordenar por"
                onChange={(value) =>
                  setSort(isSort(value) ? value : "recomendados")
                }
                options={sortOptions.map((item) => ({
                  value: item.id,
                  label: item.name,
                }))}
                value={sort}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="wrap pb-16 pt-7 lg:pb-24 lg:pt-9">
        <div className="relative">
          <div
            aria-label="Filtrar por categoría"
            className="scrollbar-none -mx-5 flex snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:scroll-px-0 sm:px-0"
            role="group"
          >
            <FilterChip
              active={category === "todo"}
              count={products.length}
              label="Todo"
              onClick={() => applyCategory("todo")}
            />
            {categories.map((item) => (
              <FilterChip
                active={category === item.id}
                count={
                  products.filter(
                    (product) => product.category === item.id,
                  ).length
                }
                key={item.id}
                label={item.name}
                onClick={() => applyCategory(item.id)}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-cream to-transparent sm:hidden"
          />
        </div>

        {activeChips.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="eyebrow text-[0.58rem] tracking-[0.18em] text-cacao-3">
              Filtros
            </span>
            {activeChips.map((chip) => (
              <ActiveChip
                key={chip.label}
                label={chip.label}
                onRemove={chip.onRemove}
              />
            ))}
            <button
              className="ml-1 text-xs font-semibold text-clay-deep underline decoration-clay/30 underline-offset-4 transition-colors hover:decoration-clay"
              onClick={clearFilters}
              type="button"
            >
              Limpiar todo
            </button>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line pb-3">
          <p className="text-xs font-medium text-cacao-3" aria-live="polite">
            <span className="font-semibold tabular-nums text-cacao">
              {visibleProducts.length}
            </span>{" "}
            {visibleProducts.length === 1 ? "pieza" : "piezas"} {resultLabel}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 sm:gap-y-11 lg:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product, index) => (
            <ProductCard index={index} key={product.id} product={product} />
          ))}

          {visibleProducts.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-line bg-cream-2 px-6 py-12 text-center">
              <p className="font-display text-2xl">
                {normalizedQuery
                  ? "No encontramos ese antojo."
                  : "Todavía no hay piezas con estos filtros."}
              </p>
              <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-relaxed text-cacao-3">
                {normalizedQuery
                  ? "Prueba con otra palabra o escríbenos y lo preparamos para ti."
                  : "Combina otros filtros o escríbenos y lo preparamos para ti."}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  className="btn btn-outline"
                  onClick={clearFilters}
                  type="button"
                >
                  Limpiar filtros
                </button>
                <a
                  className="link-arrow"
                  href={orderLink}
                  rel="noreferrer"
                  target="_blank"
                >
                  Escribir por WhatsApp
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-[54ch] text-xs leading-relaxed text-cacao-3">
            Los precios cambian según temporada y tamaño. Cada pedido se confirma
            por WhatsApp antes de entrar a la cocina.
          </p>
          <a
            className="btn btn-outline w-full sm:w-auto"
            href={orderLink}
            rel="noreferrer"
            target="_blank"
          >
            Pedir algo a medida
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}

function SearchField({
  value,
  onChange,
  onClear,
}: {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}) {
  return (
    <div className="flex w-full flex-col gap-1.5">
      <label
        className="eyebrow pl-1 text-[0.58rem] tracking-[0.18em] text-cacao-3"
        htmlFor="menu-search"
      >
        Buscar
      </label>
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cacao-3" />
        <input
          autoComplete="off"
          className="search-input h-11 w-full rounded-full border border-line bg-cream pl-10 pr-10 text-sm text-cacao transition-colors duration-200 placeholder:text-cacao-3/80 focus:border-clay"
          enterKeyHint="search"
          id="menu-search"
          onChange={(event) => onChange(event.target.value)}
          placeholder="Un antojo, un sabor..."
          spellCheck={false}
          type="search"
          value={value}
        />
        {value ? (
          <button
            aria-label="Limpiar búsqueda"
            className="absolute right-0.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-cacao-3 transition-colors duration-200 hover:bg-cream-2 hover:text-cacao"
            onClick={onClear}
            type="button"
          >
            <CloseIcon className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function FilterChip({
  active,
  count,
  label,
  onClick,
}: {
  active: boolean;
  count: number;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-pressed={active}
      className={`inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-full border px-4 text-[0.8125rem] font-medium transition-colors duration-200 ${
        active
          ? "border-cacao bg-cacao text-cream"
          : "border-line bg-transparent text-cacao-2 hover:border-cacao/25 hover:text-cacao"
      }`}
      onClick={onClick}
      type="button"
    >
      {label}
      <span
        className={`text-[0.65rem] tabular-nums ${
          active ? "text-cream/60" : "text-cacao-3"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function ActiveChip({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <button
      aria-label={`Quitar filtro ${label}`}
      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-cacao/15 bg-cream-2 pl-3 pr-2 text-xs font-medium text-cacao-2 transition-colors duration-200 hover:border-cacao/35 hover:text-cacao"
      onClick={onRemove}
      type="button"
    >
      {label}
      <CloseIcon className="h-3 w-3 text-cacao-3" />
    </button>
  );
}
