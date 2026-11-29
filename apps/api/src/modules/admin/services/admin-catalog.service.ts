import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  categoryIdSchema,
  categoryUpdateSchema,
  productInputSchema,
  type AdminProduct,
  type Category,
  type ProductInput,
} from "@ankari/contracts";
import type { Repository } from "typeorm";
import { parseWith } from "../../../common/utils/parse-body";
import { assertUuid } from "../../../common/utils/uuid";
import { toCategory } from "../../catalog/catalog.mapper";
import { CategoryEntity } from "../../catalog/entities/category.entity";
import { ProductEntity } from "../../catalog/entities/product.entity";
import { toAdminProduct } from "../admin.mapper";

const UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
  const record = error as {
    code?: string;
    driverError?: { code?: string };
  } | null;
  return (
    record?.driverError?.code === UNIQUE_VIOLATION ||
    record?.code === UNIQUE_VIOLATION
  );
}

function productFields(input: ProductInput) {
  return {
    slug: input.slug,
    name: input.name,
    categoryId: input.category,
    description: input.description,
    detail: input.detail,
    includes: input.includes,
    notes: input.notes,
    price: input.price,
    comparePrice: input.comparePrice ?? null,
    unit: input.unit,
    images: input.images,
    occasions: input.occasions,
    favorite: input.favorite ?? false,
  };
}

@Injectable()
export class AdminCatalogService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
    @InjectRepository(CategoryEntity)
    private readonly categories: Repository<CategoryEntity>,
  ) {}

  async listProducts(): Promise<AdminProduct[]> {
    const rows = await this.products.find({
      order: { createdAt: "ASC", slug: "ASC" },
    });
    return rows.map(toAdminProduct);
  }

  async getProduct(id: string): Promise<AdminProduct> {
    return toAdminProduct(await this.requireProduct(id));
  }

  async createProduct(body: unknown): Promise<AdminProduct> {
    const input = parseWith(productInputSchema, body);
    return toAdminProduct(
      await this.saveProduct(this.products.create(productFields(input))),
    );
  }

  /** Full replace: every editable field comes from the body. */
  async replaceProduct(id: string, body: unknown): Promise<AdminProduct> {
    const input = parseWith(productInputSchema, body);
    const entity = await this.requireProduct(id);
    Object.assign(entity, productFields(input));
    return toAdminProduct(await this.saveProduct(entity));
  }

  /** Orders reference products, so removing means hiding (is_active = false). */
  async deactivateProduct(id: string): Promise<void> {
    await this.setActive(id, false);
  }

  async activateProduct(id: string): Promise<AdminProduct> {
    return toAdminProduct(await this.setActive(id, true));
  }

  async listCategories(): Promise<Category[]> {
    const rows = await this.categories.find({
      order: { sortOrder: "ASC", id: "ASC" },
    });
    return rows.map(toCategory);
  }

  async updateCategory(id: string, body: unknown): Promise<Category> {
    const known = categoryIdSchema.safeParse(id);
    const entity = known.success
      ? await this.categories.findOneBy({ id: known.data })
      : null;
    if (!entity) {
      throw new NotFoundException("Category not found");
    }
    Object.assign(entity, parseWith(categoryUpdateSchema, body));
    return toCategory(await this.categories.save(entity));
  }

  private async requireProduct(id: string): Promise<ProductEntity> {
    const entity = await this.products.findOneBy({
      id: assertUuid(id, "Product"),
    });
    if (!entity) {
      throw new NotFoundException("Product not found");
    }
    return entity;
  }

  private async setActive(
    id: string,
    isActive: boolean,
  ): Promise<ProductEntity> {
    const entity = await this.requireProduct(id);
    entity.isActive = isActive;
    return this.products.save(entity);
  }

  private async saveProduct(entity: ProductEntity): Promise<ProductEntity> {
    try {
      return await this.products.save(entity);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new ConflictException("A product with this slug already exists");
      }
      throw error;
    }
  }
}
