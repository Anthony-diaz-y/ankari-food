import { DataSource } from "typeorm";
import { CategoryEntity } from "../../modules/catalog/entities/category.entity";
import { OccasionEntity } from "../../modules/catalog/entities/occasion.entity";
import { ProductEntity } from "../../modules/catalog/entities/product.entity";
import { OrderRequestEntity } from "../../modules/orders/entities/order-request.entity";
import type { DatabaseConfig } from "../config/app-config";
import { migrations } from "./migrations";

export const entities = [
  CategoryEntity,
  OccasionEntity,
  ProductEntity,
  OrderRequestEntity,
];

/** TLS options: verify the server certificate (Neon uses publicly trusted CAs). */
export function postgresSsl(
  enabled: boolean,
): { rejectUnauthorized: true } | false {
  return enabled ? { rejectUnauthorized: true } : false;
}

/** DataSource for CLIs (migrations, seed); Nest builds its own from the same options. */
export function createDataSource(config: DatabaseConfig): DataSource {
  return new DataSource({
    type: "postgres",
    url: config.databaseUrl,
    entities,
    migrations,
    synchronize: false,
    migrationsRun: false,
    logging: false,
    ssl: postgresSsl(config.databaseSsl),
    extra: { max: 10, application_name: "ankari-api" },
  });
}
