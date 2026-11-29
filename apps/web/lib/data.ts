import { cacheLife, cacheTag } from "next/cache";
import {
  loadCategories,
  loadOccasions,
  loadProduct,
  loadProducts,
} from "./api";

// Cached readers used by pages. Healthy API answers live for hours (and can be
// purged with revalidateTag("catalog")); bundled-fallback answers expire fast
// so the site recovers as soon as the API is back.

export async function getCategories() {
  "use cache";
  cacheTag("catalog");
  const { data, fallback } = await loadCategories();
  if (fallback) {
    cacheLife("minutes");
  } else {
    cacheLife("hours");
  }
  return data;
}

export async function getOccasions() {
  "use cache";
  cacheTag("catalog");
  const { data, fallback } = await loadOccasions();
  if (fallback) {
    cacheLife("minutes");
  } else {
    cacheLife("hours");
  }
  return data;
}

export async function getProducts() {
  "use cache";
  cacheTag("catalog");
  const { data, fallback } = await loadProducts();
  if (fallback) {
    cacheLife("minutes");
  } else {
    cacheLife("hours");
  }
  return data;
}

export async function getProduct(slug: string) {
  "use cache";
  cacheTag("catalog");
  const { data, fallback } = await loadProduct(slug);
  if (fallback) {
    cacheLife("minutes");
  } else {
    cacheLife("hours");
  }
  return data;
}
