import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import { categoryIdSchema } from "@ankari/contracts";
import type { Category, Occasion, Product } from "@ankari/contracts";
import { parseWith } from "../../../common/utils/parse-body";
import { toCategory, toOccasion, toProduct } from "../catalog.mapper";
import { CatalogRepository } from "../repositories/catalog.repository";

@Injectable()
export class CatalogService {
  constructor(
    @Inject(CatalogRepository) private readonly repository: CatalogRepository,
  ) {}

  async categories(): Promise<Category[]> {
    return (await this.repository.listCategories()).map(toCategory);
  }

  async occasions(): Promise<Occasion[]> {
    return (await this.repository.listOccasions()).map(toOccasion);
  }

  async products(category?: string): Promise<Product[]> {
    const categoryId =
      category === undefined
        ? undefined
        : parseWith(categoryIdSchema, category);
    return (await this.repository.listActiveProducts(categoryId)).map(
      toProduct,
    );
  }

  async product(slug: string): Promise<Product> {
    const entity = await this.repository.findActiveBySlug(slug);
    if (!entity) {
      throw new NotFoundException("Product not found");
    }
    return toProduct(entity);
  }
}
