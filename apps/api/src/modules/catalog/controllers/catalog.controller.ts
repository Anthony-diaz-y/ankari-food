import { Controller, Get, Inject, Param, Query } from "@nestjs/common";
import type { Category, Occasion, Product } from "@ankari/contracts";
import { CatalogService } from "../services/catalog.service";

@Controller()
export class CatalogController {
  constructor(
    @Inject(CatalogService) private readonly service: CatalogService,
  ) {}

  @Get("categories")
  categories(): Promise<Category[]> {
    return this.service.categories();
  }

  @Get("occasions")
  occasions(): Promise<Occasion[]> {
    return this.service.occasions();
  }

  @Get("products")
  products(@Query("category") category?: string): Promise<Product[]> {
    return this.service.products(category);
  }

  @Get("products/:slug")
  product(@Param("slug") slug: string): Promise<Product> {
    return this.service.product(slug);
  }
}
