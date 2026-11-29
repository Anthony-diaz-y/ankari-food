import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import type { Repository } from "typeorm";
import { ProductEntity } from "../../catalog/entities/product.entity";
import { OrderRequestEntity } from "../entities/order-request.entity";

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectRepository(OrderRequestEntity)
    private readonly orders: Repository<OrderRequestEntity>,
    @InjectRepository(ProductEntity)
    private readonly products: Repository<ProductEntity>,
  ) {}

  findActiveProductBySlug(slug: string): Promise<ProductEntity | null> {
    return this.products.findOne({ where: { slug, isActive: true } });
  }

  create(data: {
    customerName: string;
    phone: string;
    productId: string;
    productName: string;
    quantity: number;
    desiredDate: string;
    notes: string | null;
  }): Promise<OrderRequestEntity> {
    return this.orders.save(this.orders.create({ ...data, status: "pending" }));
  }
}
