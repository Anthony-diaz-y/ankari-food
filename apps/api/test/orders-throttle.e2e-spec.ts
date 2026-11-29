import { Module, type INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ThrottlerModule } from "@nestjs/throttler";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { configureApp } from "../src/common/http/configure-app";
import { loadConfig } from "../src/common/config/app-config";
import { OrdersController } from "../src/modules/orders/controllers/orders.controller";
import { OrdersService } from "../src/modules/orders/services/orders.service";

// No database: the service is stubbed so only the throttling of POST /api/orders is exercised.
const LIMIT = 3;
const calls: unknown[] = [];

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: LIMIT }])],
  controllers: [OrdersController],
  providers: [
    {
      provide: OrdersService,
      useValue: {
        create: (body: unknown) => {
          calls.push(body);
          return Promise.resolve({
            id: "00000000-0000-0000-0000-000000000000",
            whatsappUrl: "https://wa.me/51940343901?text=hola",
          });
        },
      },
    },
  ],
})
class ThrottleTestModule {}

describe("POST /api/orders throttling", () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ThrottleTestModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app, loadConfig());
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it("answers 429 once the per-IP limit is exceeded", async () => {
    const server = app.getHttpServer();
    for (let i = 0; i < LIMIT; i++) {
      await request(server).post("/api/orders").send({}).expect(201);
    }
    const blocked = await request(server).post("/api/orders").send({});
    expect(blocked.status).toBe(429);
    expect(blocked.body.detail).toBeDefined();
    expect(calls).toHaveLength(LIMIT);
  });
});
