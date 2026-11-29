import {
  Body,
  Controller,
  HttpCode,
  Inject,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { OrderRequestCreated } from "@ankari/contracts";
import { OrdersService } from "../services/orders.service";

@Controller("orders")
export class OrdersController {
  constructor(@Inject(OrdersService) private readonly service: OrdersService) {}

  @Post()
  @HttpCode(201)
  @UseGuards(ThrottlerGuard)
  create(@Body() body: unknown): Promise<OrderRequestCreated> {
    return this.service.create(body);
  }
}
