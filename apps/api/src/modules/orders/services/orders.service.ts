import { Inject, Injectable } from "@nestjs/common";
import {
  orderRequestInputSchema,
  type OrderRequestCreated,
} from "@ankari/contracts";
import { APP_CONFIG, type AppConfig } from "../../../common/config/app-config";
import { parseWith, validationError } from "../../../common/utils/parse-body";
import { isBeforeTodayInLima } from "../lib/lima-date";
import {
  buildWhatsappMessage,
  buildWhatsappUrl,
} from "../lib/whatsapp-message";
import { OrdersRepository } from "../repositories/orders.repository";

@Injectable()
export class OrdersService {
  constructor(
    @Inject(OrdersRepository) private readonly repository: OrdersRepository,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /**
   * Validates and stores an order request. Every rejection is a 400 with per-field
   * errors (unknown/inactive product -> productSlug, past date -> desiredDate).
   */
  async create(
    body: unknown,
    now: Date = new Date(),
  ): Promise<OrderRequestCreated> {
    const input = parseWith(orderRequestInputSchema, body);

    if (isBeforeTodayInLima(input.desiredDate, now)) {
      throw validationError({
        desiredDate: [
          "desiredDate cannot be earlier than today (America/Lima)",
        ],
      });
    }

    const product = await this.repository.findActiveProductBySlug(
      input.productSlug,
    );
    if (!product) {
      throw validationError({
        productSlug: ["Unknown or unavailable product"],
      });
    }

    const notes = input.notes ? input.notes : null;
    const order = await this.repository.create({
      customerName: input.customerName,
      phone: input.phone,
      productId: product.id,
      productName: product.name,
      quantity: input.quantity,
      desiredDate: input.desiredDate,
      notes,
    });

    const message = buildWhatsappMessage({
      customerName: order.customerName,
      productName: order.productName,
      quantity: order.quantity,
      desiredDate: order.desiredDate,
      notes: order.notes,
    });
    return {
      id: order.id,
      whatsappUrl: buildWhatsappUrl(this.config.whatsappNumber, message),
    };
  }
}
