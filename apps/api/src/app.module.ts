import { Module } from "@nestjs/common";
import { AppConfigModule } from "./common/config/app-config.module";
import { DatabaseModule } from "./common/database/database.module";
import { AdminModule } from "./modules/admin/admin.module";
import { CatalogModule } from "./modules/catalog/catalog.module";
import { HealthModule } from "./modules/health/health.module";
import { OrdersModule } from "./modules/orders/orders.module";

@Module({
  imports: [
    AppConfigModule,
    DatabaseModule,
    HealthModule,
    CatalogModule,
    OrdersModule,
    AdminModule,
  ],
})
export class AppModule {}
