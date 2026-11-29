import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  UseGuards,
} from "@nestjs/common";
import type { Category } from "@ankari/contracts";
import { AdminAuthGuard } from "../../../common/auth/admin-auth.guard";
import { AdminCatalogService } from "../services/admin-catalog.service";

@Controller("admin/categories")
@UseGuards(AdminAuthGuard)
export class AdminCategoriesController {
  constructor(
    @Inject(AdminCatalogService) private readonly service: AdminCatalogService,
  ) {}

  @Get()
  list(): Promise<Category[]> {
    return this.service.listCategories();
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: unknown): Promise<Category> {
    return this.service.updateCategory(id, body);
  }
}
