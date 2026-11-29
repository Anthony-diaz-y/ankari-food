import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from "@nestjs/common";
import type { AdminProduct } from "@ankari/contracts";
import { AdminAuthGuard } from "../../../common/auth/admin-auth.guard";
import { AdminCatalogService } from "../services/admin-catalog.service";

@Controller("admin/products")
@UseGuards(AdminAuthGuard)
export class AdminProductsController {
  constructor(
    @Inject(AdminCatalogService) private readonly service: AdminCatalogService,
  ) {}

  @Get()
  list(): Promise<AdminProduct[]> {
    return this.service.listProducts();
  }

  @Get(":id")
  get(@Param("id") id: string): Promise<AdminProduct> {
    return this.service.getProduct(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() body: unknown): Promise<AdminProduct> {
    return this.service.createProduct(body);
  }

  @Put(":id")
  replace(
    @Param("id") id: string,
    @Body() body: unknown,
  ): Promise<AdminProduct> {
    return this.service.replaceProduct(id, body);
  }

  @Delete(":id")
  @HttpCode(204)
  async deactivate(@Param("id") id: string): Promise<void> {
    await this.service.deactivateProduct(id);
  }

  @Post(":id/activate")
  @HttpCode(200)
  activate(@Param("id") id: string): Promise<AdminProduct> {
    return this.service.activateProduct(id);
  }
}
