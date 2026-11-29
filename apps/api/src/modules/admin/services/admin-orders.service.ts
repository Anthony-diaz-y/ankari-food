import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import {
  adminOrderListQuerySchema,
  orderStatusUpdateSchema,
  type OrderRequest,
} from "@ankari/contracts";
import { In, type Repository } from "typeorm";
import { parseWith } from "../../../common/utils/parse-body";
import { assertUuid } from "../../../common/utils/uuid";
import { ProductEntity } from "../../catalog/entities/product.entity";
import { OrderRequestEntity } from "../../orders/entities/order-request.entity";
import { toOrderRequest } from "../admin.mapper";

export type OrderPage = {
  items: OrderRequest[];
  total: number;
  page: number;
  pageSize: number;
};

@Injectable()
export class AdminOrdersService {
  constructor(
    @InjectRepository(OrderRequestEntity)
    private readonly orders: Repository<OrderRequestEntity>,
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
  ) {}

  async list(query: unknown): Promise<OrderPage> {
    const { page, pageSize, status } = parseWith(
      adminOrderListQuerySchema,
      query,
    );
    const [rows, total] = await this.orders.findAndCount({
      where: status ? { status } : {},
      order: { createdAt: "DESC", id: "DESC" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    const slugs = await this.slugsFor(rows);
    return {
      items: rows.map((row) =>
        toOrderRequest(row, slugs.get(row.productId) ?? ""),
      ),
      total,
      page,
      pageSize,
    };
  }

  async updateStatus(id: string, body: unknown): Promise<OrderRequest> {
    const { status } = parseWith(orderStatusUpdateSchema, body);
    const entity = await this.orders.findOneBy({
      id: assertUuid(id, "Order request"),
    });
    if (!entity) {
      throw new NotFoundException("Order request not found");
    }
    entity.status = status;
    const saved = await this.orders.save(entity);
    const slugs = await this.slugsFor([saved]);
    return toOrderRequest(saved, slugs.get(saved.productId) ?? "");
  }

  private async slugsFor(
    rows: OrderRequestEntity[],
  ): Promise<Map<string, string>> {
    if (rows.length === 0) {
      return new Map();
    }
    const products = await this.products.find({
      where: { id: In([...new Set(rows.map((row) => row.productId))]) },
      select: { id: true, slug: true },
    });
    return new Map(products.map((product) => [product.id, product.slug]));
  }
}
