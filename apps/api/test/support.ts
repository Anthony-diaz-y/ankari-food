import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { DataSource } from "typeorm";
import { AppModule } from "../src/app.module";
import { APP_CONFIG } from "../src/common/config/app-config";
import { configureApp } from "../src/common/http/configure-app";
import { seedCatalog } from "../src/modules/catalog/seed/seed-catalog";

export type TestApp = { app: INestApplication; dataSource: DataSource };

export async function createTestApp(): Promise<TestApp> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app, app.get(APP_CONFIG));
  await app.init();
  return { app, dataSource: app.get(DataSource) };
}

/** Empties the order and catalog tables and re-seeds the placeholder catalog. */
export async function resetCatalog(dataSource: DataSource): Promise<void> {
  await dataSource.query(
    "TRUNCATE order_requests, products, occasions, categories CASCADE",
  );
  await seedCatalog(dataSource);
}

export async function countOrders(dataSource: DataSource): Promise<number> {
  const rows = await dataSource.query<{ count: string }[]>(
    "SELECT count(*) FROM order_requests",
  );
  return Number(rows[0]?.count);
}
