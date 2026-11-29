import type { AdminProduct, OrderRequest } from "@ankari/contracts";
import { toProduct } from "../catalog/catalog.mapper";
import type { ProductEntity } from "../catalog/entities/product.entity";
import type { OrderRequestEntity } from "../orders/entities/order-request.entity";

export function toAdminProduct(entity: ProductEntity): AdminProduct {
  return {
    ...toProduct(entity),
    isActive: entity.isActive,
    createdAt: entity.createdAt.toISOString(),
    updatedAt: entity.updatedAt.toISOString(),
  };
}

export function toOrderRequest(
  entity: OrderRequestEntity,
  productSlug: string,
): OrderRequest {
  return {
    id: entity.id,
    customerName: entity.customerName,
    phone: entity.phone,
    productSlug,
    productName: entity.productName,
    quantity: entity.quantity,
    desiredDate: entity.desiredDate,
    notes: entity.notes,
    status: entity.status,
    createdAt: entity.createdAt.toISOString(),
  };
}
