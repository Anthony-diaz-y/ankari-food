import type {
  Category,
  CategoryId,
  Occasion,
  OccasionId,
  Product,
} from "@ankari/contracts";
import type { CategoryEntity } from "./entities/category.entity";
import type { OccasionEntity } from "./entities/occasion.entity";
import type { ProductEntity } from "./entities/product.entity";

export function toCategory(entity: CategoryEntity): Category {
  return {
    id: entity.id as CategoryId,
    name: entity.name,
    description: entity.description,
    image: entity.image,
  };
}

export function toOccasion(entity: OccasionEntity): Occasion {
  return { id: entity.id as OccasionId, name: entity.name };
}

export function toProduct(entity: ProductEntity): Product {
  return {
    id: entity.id,
    slug: entity.slug,
    name: entity.name,
    category: entity.categoryId as CategoryId,
    description: entity.description,
    detail: entity.detail,
    includes: entity.includes,
    notes: entity.notes,
    price: entity.price,
    ...(entity.comparePrice === null
      ? {}
      : { comparePrice: entity.comparePrice }),
    unit: entity.unit,
    images: entity.images,
    occasions: entity.occasions as OccasionId[],
    favorite: entity.favorite,
  };
}
