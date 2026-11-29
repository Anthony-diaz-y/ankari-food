import type { DataSource } from "typeorm";
import { CategoryEntity } from "../entities/category.entity";
import { OccasionEntity } from "../entities/occasion.entity";
import { ProductEntity } from "../entities/product.entity";
import { categories, occasions, products } from "./catalog.data";

export type SeedResult = {
  categories: number;
  occasions: number;
  products: number;
};

/**
 * Inserts the placeholder catalog. Idempotent: rows that already exist (same id or
 * slug) are left untouched, so edits made later from the admin panel survive a re-run.
 * Returns how many rows were actually inserted.
 */
export async function seedCatalog(dataSource: DataSource): Promise<SeedResult> {
  return dataSource.transaction(async (manager) => {
    const insertedCategories = await manager
      .createQueryBuilder()
      .insert()
      .into(CategoryEntity)
      .values(
        categories.map((category, index) => ({
          ...category,
          sortOrder: index,
        })),
      )
      .orIgnore()
      .returning("id")
      .execute();

    const insertedOccasions = await manager
      .createQueryBuilder()
      .insert()
      .into(OccasionEntity)
      .values(
        occasions.map((occasion, index) => ({ ...occasion, sortOrder: index })),
      )
      .orIgnore()
      .returning("id")
      .execute();

    // Increasing created_at keeps the storefront order stable (list sorts by it).
    const base = Date.now();
    const insertedProducts = await manager
      .createQueryBuilder()
      .insert()
      .into(ProductEntity)
      .values(
        products.map((product, index) => {
          const { category, comparePrice, favorite, ...rest } = product;
          return {
            ...rest,
            categoryId: category,
            comparePrice: comparePrice ?? null,
            favorite: favorite ?? false,
            isActive: true,
            createdAt: new Date(base + index),
          };
        }),
      )
      .orIgnore()
      .returning("id")
      .execute();

    return {
      categories: insertedCategories.raw.length,
      occasions: insertedOccasions.raw.length,
      products: insertedProducts.raw.length,
    };
  });
}
