import type { INestApplication } from "@nestjs/common";
import {
  categoryIds,
  categorySchema,
  occasionSchema,
  orderRequestCreatedSchema,
  occasionIds,
  productSchema,
} from "@ankari/contracts";
import request from "supertest";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { products as seedProducts } from "../src/modules/catalog/seed/catalog.data";
import { seedCatalog } from "../src/modules/catalog/seed/seed-catalog";
import { dbTestsEnabled } from "./database-url";
import { countOrders, createTestApp, resetCatalog } from "./support";

const futureDate = "2999-01-01";
const validOrder = {
  customerName: "Ana Pérez",
  phone: "940 343 901",
  productSlug: "tarta-de-chocolate",
  quantity: 2,
  desiredDate: futureDate,
  notes: "Sin frutos secos",
};

// Needs PostgreSQL: runs only with ANKARI_DB_TESTS=1 (pnpm --filter @ankari/api test:db).
describe.runIf(dbTestsEnabled())("Ankari API (PostgreSQL)", () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
  });

  afterAll(async () => {
    await app?.close();
  });

  beforeEach(async () => {
    await resetCatalog(dataSource);
  });

  const http = () => request(app.getHttpServer());

  describe("GET /api/health", () => {
    it("reports the API and the database", async () => {
      const res = await http().get("/api/health").expect(200);
      expect(res.body).toEqual({ status: "ok", database: "ok" });
    });
  });

  describe("GET /api/categories and /api/occasions", () => {
    it("lists categories in catalog order matching the contract", async () => {
      const res = await http().get("/api/categories").expect(200);
      expect(res.body.map((c: { id: string }) => c.id)).toEqual([
        ...categoryIds,
      ]);
      for (const category of res.body) {
        expect(categorySchema.safeParse(category).success).toBe(true);
      }
    });

    it("lists occasions in catalog order matching the contract", async () => {
      const res = await http().get("/api/occasions").expect(200);
      expect(res.body.map((o: { id: string }) => o.id)).toEqual([
        ...occasionIds,
      ]);
      for (const occasion of res.body) {
        expect(occasionSchema.safeParse(occasion).success).toBe(true);
      }
    });
  });

  describe("GET /api/products", () => {
    it("lists every seeded product with numeric prices", async () => {
      const res = await http().get("/api/products").expect(200);
      expect(res.body).toHaveLength(seedProducts.length);
      for (const product of res.body) {
        expect(productSchema.safeParse(product).success).toBe(true);
        expect(typeof product.price).toBe("number");
      }
      expect(res.body.map((p: { slug: string }) => p.slug)).toEqual(
        seedProducts.map((p) => p.slug),
      );
    });

    it("filters by category", async () => {
      const res = await http()
        .get("/api/products?category=postres")
        .expect(200);
      const expected = seedProducts.filter((p) => p.category === "postres");
      expect(res.body).toHaveLength(expected.length);
      expect(
        res.body.every((p: { category: string }) => p.category === "postres"),
      ).toBe(true);
    });

    it("rejects an unknown category with 400", async () => {
      const res = await http().get("/api/products?category=pizza").expect(400);
      expect(res.body.errors).toBeDefined();
    });

    it("hides inactive products", async () => {
      await dataSource.query(
        "UPDATE products SET is_active = false WHERE slug = 'tarta-de-chocolate'",
      );
      const res = await http().get("/api/products").expect(200);
      expect(res.body).toHaveLength(seedProducts.length - 1);
      expect(
        res.body.some((p: { slug: string }) => p.slug === "tarta-de-chocolate"),
      ).toBe(false);
    });
  });

  describe("GET /api/products/:slug", () => {
    it("returns the product", async () => {
      const res = await http()
        .get("/api/products/caja-de-macarons")
        .expect(200);
      expect(productSchema.safeParse(res.body).success).toBe(true);
      expect(res.body.slug).toBe("caja-de-macarons");
      expect(res.body.comparePrice).toBe(400);
    });

    it("returns 404 for an unknown slug", async () => {
      await http().get("/api/products/no-existe").expect(404);
    });

    it("returns 404 for an inactive product", async () => {
      await dataSource.query(
        "UPDATE products SET is_active = false WHERE slug = 'caja-de-macarons'",
      );
      await http().get("/api/products/caja-de-macarons").expect(404);
    });
  });

  describe("POST /api/orders", () => {
    it("stores the request as pending and returns the WhatsApp link", async () => {
      const res = await http().post("/api/orders").send(validOrder).expect(201);
      expect(orderRequestCreatedSchema.safeParse(res.body).success).toBe(true);

      const url = new URL(res.body.whatsappUrl);
      expect(url.origin + url.pathname).toBe("https://wa.me/51940343901");
      const text = url.searchParams.get("text") ?? "";
      expect(text).toContain("2 x Tarta de chocolate");
      expect(text).toContain("1 de enero de 2999");
      expect(text).toContain("Ana Pérez");
      expect(text).toContain("Sin frutos secos");

      const rows = await dataSource.query(
        "SELECT * FROM order_requests WHERE id = $1",
        [res.body.id],
      );
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({
        customer_name: "Ana Pérez",
        phone: "51940343901",
        product_name: "Tarta de chocolate",
        quantity: 2,
        notes: "Sin frutos secos",
        status: "pending",
      });
    });

    it("rejects an invalid body with 400 field errors and stores nothing", async () => {
      const before = await countOrders(dataSource);
      const res = await http()
        .post("/api/orders")
        .send({ ...validOrder, customerName: "A", phone: "123", quantity: 0 })
        .expect(400);
      expect(Object.keys(res.body.errors).sort()).toEqual([
        "customerName",
        "phone",
        "quantity",
      ]);
      expect(await countOrders(dataSource)).toBe(before);
    });

    it("rejects a missing body with 400 and stores nothing", async () => {
      const before = await countOrders(dataSource);
      await http().post("/api/orders").expect(400);
      expect(await countOrders(dataSource)).toBe(before);
    });

    it("rejects an unknown product slug with 400 and stores nothing", async () => {
      const before = await countOrders(dataSource);
      const res = await http()
        .post("/api/orders")
        .send({ ...validOrder, productSlug: "no-existe" })
        .expect(400);
      expect(res.body.errors.productSlug).toBeDefined();
      expect(await countOrders(dataSource)).toBe(before);
    });

    it("rejects an inactive product with 400 and stores nothing", async () => {
      await dataSource.query(
        "UPDATE products SET is_active = false WHERE slug = 'tarta-de-chocolate'",
      );
      const before = await countOrders(dataSource);
      const res = await http().post("/api/orders").send(validOrder).expect(400);
      expect(res.body.errors.productSlug).toBeDefined();
      expect(await countOrders(dataSource)).toBe(before);
    });

    it("rejects a past date with 400 and stores nothing", async () => {
      const before = await countOrders(dataSource);
      const res = await http()
        .post("/api/orders")
        .send({ ...validOrder, desiredDate: "2000-01-01" })
        .expect(400);
      expect(res.body.errors.desiredDate).toBeDefined();
      expect(await countOrders(dataSource)).toBe(before);
    });
  });

  describe("seed", () => {
    it("is idempotent and keeps later edits", async () => {
      await dataSource.query(
        "UPDATE products SET price = 999 WHERE slug = 'tarta-de-chocolate'",
      );
      const again = await seedCatalog(dataSource);
      expect(again).toEqual({ categories: 0, occasions: 0, products: 0 });
      const rows = await dataSource.query("SELECT count(*) FROM products");
      expect(Number(rows[0].count)).toBe(seedProducts.length);
      const res = await http()
        .get("/api/products/tarta-de-chocolate")
        .expect(200);
      expect(res.body.price).toBe(999);
    });
  });
});
