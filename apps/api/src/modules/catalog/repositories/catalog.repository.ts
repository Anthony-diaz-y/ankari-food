import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { CategoryEntity } from "../entities/category.entity";
import { OccasionEntity } from "../entities/occasion.entity";
import { ProductEntity } from "../entities/product.entity";

@Injectable()
export class CatalogRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categories: Repository<CategoryEntity>,
    @InjectRepository(OccasionEntity)
    private readonly occasions: Repository<OccasionEntity>,
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
  ) {}

  listCategories(): Promise<CategoryEntity[]> {
    return this.categories.find({ order: { sortOrder: "ASC", id: "ASC" } });
  }

  listOccasions(): Promise<OccasionEntity[]> {
    return this.occasions.find({ order: { sortOrder: "ASC", id: "ASC" } });
  }

  listActiveProducts(categoryId?: string): Promise<ProductEntity[]> {
    return this.products.find({
      where: { isActive: true, ...(categoryId ? { categoryId } : {}) },
      order: { createdAt: "ASC", slug: "ASC" },
    });
  }

  findActiveBySlug(slug: string): Promise<ProductEntity | null> {
    return this.products.findOne({ where: { slug, isActive: true } });
  }
}
