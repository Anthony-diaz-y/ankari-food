import { Module } from "@nestjs/common";
import { ThrottlerModule } from "@nestjs/throttler";
import { loginTracker } from "../../common/http/client-ip";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AdminAuthGuard } from "../../common/auth/admin-auth.guard";
import { PASSWORD_VERIFIER, verifyPassword } from "../../common/auth/password";
import { APP_CONFIG, type AppConfig } from "../../common/config/app-config";
import { CategoryEntity } from "../catalog/entities/category.entity";
import { ProductEntity } from "../catalog/entities/product.entity";
import { OrderRequestEntity } from "../orders/entities/order-request.entity";
import { AdminAuthController } from "./controllers/admin-auth.controller";
import { AdminCategoriesController } from "./controllers/admin-categories.controller";
import { AdminOrdersController } from "./controllers/admin-orders.controller";
import { AdminProductsController } from "./controllers/admin-products.controller";
import { AdminUploadsController } from "./controllers/admin-uploads.controller";
import { AdminAuthService } from "./services/admin-auth.service";
import { AdminCatalogService } from "./services/admin-catalog.service";
import { AdminOrdersService } from "./services/admin-orders.service";
import { UploadsService } from "./services/uploads.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductEntity,
      CategoryEntity,
      OrderRequestEntity,
    ]),
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => [
        {
          ttl: 60_000,
          limit: config.loginRateLimit,
          getTracker: (req: Record<string, unknown>) =>
            loginTracker(
              req as Parameters<typeof loginTracker>[0],
              config.bffSecret,
            ),
        },
      ],
    }),
  ],
  controllers: [
    AdminAuthController,
    AdminProductsController,
    AdminCategoriesController,
    AdminOrdersController,
    AdminUploadsController,
  ],
  providers: [
    AdminAuthGuard,
    AdminAuthService,
    AdminCatalogService,
    AdminOrdersService,
    UploadsService,
    { provide: PASSWORD_VERIFIER, useValue: verifyPassword },
  ],
})
export class AdminModule {}
