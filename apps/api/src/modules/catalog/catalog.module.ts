import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CatalogController } from "./controllers/catalog.controller";
import { CategoryEntity } from "./entities/category.entity";
import { OccasionEntity } from "./entities/occasion.entity";
import { ProductEntity } from "./entities/product.entity";
import { CatalogRepository } from "./repositories/catalog.repository";
import { CatalogService } from "./services/catalog.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryEntity, OccasionEntity, ProductEntity]),
  ],
  controllers: [CatalogController],
  providers: [CatalogRepository, CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
