import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Query,
  UseGuards,
} from "@nestjs/common";
import type { OrderRequest } from "@ankari/contracts";
import { AdminAuthGuard } from "../../../common/auth/admin-auth.guard";
import {
  AdminOrdersService,
  type OrderPage,
} from "../services/admin-orders.service";

@Controller("admin/orders")
@UseGuards(AdminAuthGuard)
export class AdminOrdersController {
  constructor(
    @Inject(AdminOrdersService) private readonly service: AdminOrdersService,
  ) {}

  @Get()
  list(@Query() query: unknown): Promise<OrderPage> {
    return this.service.list(query);
  }

  @Patch(":id")
  updateStatus(
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<OrderRequest> {
    return this.service.updateStatus(id, body);
  }
}
