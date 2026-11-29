import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ThrottlerModule } from "@nestjs/throttler";
import { APP_CONFIG, type AppConfig } from "../../common/config/app-config";
import { ProductEntity } from "../catalog/entities/product.entity";
import { OrdersController } from "./controllers/orders.controller";
import { OrderRequestEntity } from "./entities/order-request.entity";
import { OrdersRepository } from "./repositories/orders.repository";
import { OrdersService } from "./services/orders.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([OrderRequestEntity, ProductEntity]),
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => [
        { ttl: 60_000, limit: config.ordersRateLimit },
      ],
    }),
  ],
  controllers: [OrdersController],
  providers: [OrdersRepository, OrdersService],
})
export class OrdersModule {}
