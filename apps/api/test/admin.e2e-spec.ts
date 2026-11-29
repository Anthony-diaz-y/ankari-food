import type { INestApplication } from "@nestjs/common";
import {
  adminProductSchema,
  orderRequestSchema,
  type ProductInput,
} from "@ankari/contracts";
import request from "supertest";
import { DataSource } from "typeorm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { signSession } from "../src/common/auth/session-token";
import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD,
  TEST_AUTH_SECRET,
} from "./admin-fixtures";
import { dbTestsEnabled } from "./database-url";
import { countOrders, createTestApp, resetCatalog } from "./support";

const MISSING_ID = "00000000-0000-4000-8000-000000000000";

const newProduct: ProductInput = {
  slug: "brownie-nuevo",
  name: "Brownie nuevo",
  category: "postres",
  description: "Brownie de prueba",
  detail: "Detalle del brownie de prueba",
  includes: ["6 porciones"],
  notes: ["Sin frutos secos"],
  price: 45,
  comparePrice: 55,
  unit: "caja",
  images: ["https://res.cloudinary.com/demo/image/upload/brownie.jpg"],
  occasions: ["regalo", "compartir"],
  favorite: true,
};

async function countProducts(dataSource: DataSource): Promise<number> {
  const rows = await dataSource.query("SELECT count(*) FROM products");
  return Number(rows[0].count);
}

async function snapshot(dataSource: DataSource): Promise<string> {
  const products = await dataSource.query(
    "SELECT id, slug, name, price, compare_price, is_active, updated_at FROM products ORDER BY id",
  );
  const categories = await dataSource.query(
    "SELECT * FROM categories ORDER BY id",
  );
  const orders = await dataSource.query(
    "SELECT * FROM order_requests ORDER BY id",
  );
  return JSON.stringify({ products, categories, orders });
}

// Needs PostgreSQL: runs only with ANKARI_DB_TESTS=1 (pnpm --filter @ankari/api test:db).
describe.runIf(dbTestsEnabled())("Admin API (PostgreSQL)", () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let token: string;

  beforeAll(async () => {
    ({ app, dataSource } = await createTestApp());
    const login = await request(app.getHttpServer())
      .post("/api/admin/auth/login")
      .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD })
      .expect(200);
    token = login.body.token;
  });

  afterAll(async () => {
    await app?.close();
  });

  beforeEach(async () => {
    await resetCatalog(dataSource);
  });

  const http = () => request(app.getHttpServer());
  const asAdmin = <T extends request.Test>(test: T): T =>
    test.set("Authorization", `Bearer ${token}`) as T;

  async function seedOrders(): Promise<string[]> {
    const [product] = await dataSource.query(
      "SELECT id, name FROM products WHERE slug = 'tarta-de-chocolate'",
    );
    const ids: string[] = [];
    const rows: [string, string, string][] = [
      ["Ana Pérez", "pending", "2030-01-01T10:00:00Z"],
      ["Beto Díaz", "confirmed", "2030-01-02T10:00:00Z"],
      ["Carla Ruiz", "pending", "2030-01-03T10:00:00Z"],
    ];
    for (const [name, status, createdAt] of rows) {
      const inserted = await dataSource.query(
        `INSERT INTO order_requests
           (customer_name, phone, product_id, product_name, quantity, desired_date, notes, status, created_at)
         VALUES ($1, '51940343901', $2, $3, 1, '2999-01-01', NULL, $4, $5) RETURNING id`,
        [name, product.id, product.name, status, createdAt],
      );
      ids.push(inserted[0].id);
    }
    return ids;
  }

  describe("authentication", () => {
    const firstId = MISSING_ID;
    const routes: [string, string][] = [
      ["get", "/api/admin/auth/me"],
      ["get", "/api/admin/products"],
      ["get", `/api/admin/products/${firstId}`],
      ["post", "/api/admin/products"],
      ["put", `/api/admin/products/${firstId}`],
      ["delete", `/api/admin/products/${firstId}`],
      ["post", `/api/admin/products/${firstId}/activate`],
      ["get", "/api/admin/categories"],
      ["patch", "/api/admin/categories/postres"],
      ["get", "/api/admin/orders"],
      ["patch", `/api/admin/orders/${firstId}`],
      ["post", "/api/admin/uploads/signature"],
    ];
    type Verb = "get" | "post" | "put" | "patch" | "delete";

    it.each(routes)(
      "%s %s answers 401 without a token or with a bad one and changes nothing",
      async (verb, path) => {
        await seedOrders();
        const before = await snapshot(dataSource);
        const expired = signSession(
          { email: TEST_ADMIN_EMAIL },
          TEST_AUTH_SECRET,
          -5,
        ).token;
        const forged = signSession(
          { email: TEST_ADMIN_EMAIL },
          "z".repeat(40),
          3600,
        ).token;
        const body = {
          ...newProduct,
          name: "Hackeado",
          status: "cancelled",
          description: "x",
        };
        for (const header of [
          undefined,
          "Bearer garbage",
          `Bearer ${expired}`,
          `Bearer ${forged}`,
        ]) {
          const test = http()[verb as Verb](path).send(body);
          const res = await (header ? test.set("Authorization", header) : test);
          expect(res.status).toBe(401);
          expect(res.body).toEqual({ detail: "No autorizado" });
        }
        expect(await snapshot(dataSource)).toBe(before);
      },
    );

    it("login and /me work against the real configuration", async () => {
      const me = await asAdmin(http().get("/api/admin/auth/me")).expect(200);
      expect(me.body.email).toBe(TEST_ADMIN_EMAIL);
    });

    it("rejects wrong credentials with a generic 401", async () => {
      const res = await http()
        .post("/api/admin/auth/login")
        .send({ email: TEST_ADMIN_EMAIL, password: "wrong" })
        .expect(401);
      expect(res.body).toEqual({ detail: "Credenciales inválidas" });
    });
  });

  describe("products", () => {
    it("lists every product including inactive ones", async () => {
      await dataSource.query(
        "UPDATE products SET is_active = false WHERE slug = 'tarta-de-chocolate'",
      );
      const res = await asAdmin(http().get("/api/admin/products")).expect(200);
      const total = await countProducts(dataSource);
      expect(res.body).toHaveLength(total);
      for (const product of res.body) {
        expect(adminProductSchema.safeParse(product).success).toBe(true);
      }
      const tarta = res.body.find(
        (p: { slug: string }) => p.slug === "tarta-de-chocolate",
      );
      expect(tarta.isActive).toBe(false);
    });

    it("gets one product by id and answers 404 for unknown or malformed ids", async () => {
      const [row] = await dataSource.query("SELECT id FROM products LIMIT 1");
      const ok = await asAdmin(
        http().get(`/api/admin/products/${row.id}`),
      ).expect(200);
      expect(adminProductSchema.safeParse(ok.body).success).toBe(true);
      await asAdmin(http().get(`/api/admin/products/${MISSING_ID}`)).expect(
        404,
      );
      await asAdmin(http().get("/api/admin/products/not-a-uuid")).expect(404);
    });

    it("creates a product (201) that the public catalog then shows", async () => {
      const before = await countProducts(dataSource);
      const res = await asAdmin(
        http().post("/api/admin/products").send(newProduct),
      ).expect(201);
      expect(adminProductSchema.safeParse(res.body).success).toBe(true);
      expect(res.body).toMatchObject({ ...newProduct, isActive: true });
      expect(await countProducts(dataSource)).toBe(before + 1);
      const pub = await http().get("/api/products/brownie-nuevo").expect(200);
      expect(pub.body.name).toBe("Brownie nuevo");
      expect(pub.body.isActive).toBeUndefined();
    });

    it("rejects a duplicate slug with 409 and leaves the data unchanged", async () => {
      await asAdmin(http().post("/api/admin/products").send(newProduct)).expect(
        201,
      );
      const before = await snapshot(dataSource);
      await asAdmin(
        http()
          .post("/api/admin/products")
          .send({ ...newProduct, name: "Otro" }),
      ).expect(409);
      expect(await snapshot(dataSource)).toBe(before);
    });

    it("rejects an invalid product with 400 field errors and stores nothing", async () => {
      const before = await snapshot(dataSource);
      const res = await asAdmin(
        http()
          .post("/api/admin/products")
          .send({ ...newProduct, slug: "Bad Slug", price: -1, images: [] }),
      ).expect(400);
      expect(res.body.detail).toBe("Validation failed");
      expect(Object.keys(res.body.errors).sort()).toEqual([
        "images",
        "price",
        "slug",
      ]);
      await asAdmin(http().post("/api/admin/products")).expect(400);
      expect(await snapshot(dataSource)).toBe(before);
    });

    it("replaces a product entirely (PUT), clearing omitted optional fields", async () => {
      const created = await asAdmin(
        http().post("/api/admin/products").send(newProduct),
      ).expect(201);
      const {
        comparePrice: _omit,
        favorite: _fav,
        ...withoutOptionals
      } = newProduct;
      const res = await asAdmin(
        http()
          .put(`/api/admin/products/${created.body.id}`)
          .send({ ...withoutOptionals, name: "Brownie editado", price: 50 }),
      ).expect(200);
      expect(res.body).toMatchObject({
        id: created.body.id,
        name: "Brownie editado",
        price: 50,
      });
      expect(res.body.comparePrice).toBeUndefined();
      expect(res.body.favorite).toBe(false);
      const pub = await http().get("/api/products/brownie-nuevo").expect(200);
      expect(pub.body.name).toBe("Brownie editado");
    });

    it("answers 404 for PUT on an unknown product and 409 when the slug belongs to another", async () => {
      await asAdmin(
        http().put(`/api/admin/products/${MISSING_ID}`).send(newProduct),
      ).expect(404);
      const created = await asAdmin(
        http().post("/api/admin/products").send(newProduct),
      ).expect(201);
      const before = await snapshot(dataSource);
      await asAdmin(
        http()
          .put(`/api/admin/products/${created.body.id}`)
          .send({ ...newProduct, slug: "tarta-de-chocolate" }),
      ).expect(409);
      await asAdmin(
        http()
          .put(`/api/admin/products/${created.body.id}`)
          .send({ ...newProduct, price: 0 }),
      ).expect(400);
      expect(await snapshot(dataSource)).toBe(before);
    });

    it("deactivates (204) instead of deleting: hidden from the public API, kept for its orders, and reactivatable", async () => {
      const ids = await seedOrders();
      const [row] = await dataSource.query(
        "SELECT id FROM products WHERE slug = 'tarta-de-chocolate'",
      );
      const productsBefore = await countProducts(dataSource);

      await asAdmin(http().delete(`/api/admin/products/${row.id}`)).expect(204);
      expect(await countProducts(dataSource)).toBe(productsBefore);
      expect(await countOrders(dataSource)).toBe(ids.length);

      const list = await http().get("/api/products").expect(200);
      expect(list.body.map((p: { slug: string }) => p.slug)).not.toContain(
        "tarta-de-chocolate",
      );
      await http().get("/api/products/tarta-de-chocolate").expect(404);
      const admin = await asAdmin(
        http().get(`/api/admin/products/${row.id}`),
      ).expect(200);
      expect(admin.body.isActive).toBe(false);

      // Idempotent.
      await asAdmin(http().delete(`/api/admin/products/${row.id}`)).expect(204);

      const activated = await asAdmin(
        http().post(`/api/admin/products/${row.id}/activate`),
      ).expect(200);
      expect(activated.body.isActive).toBe(true);
      await http().get("/api/products/tarta-de-chocolate").expect(200);
    });

    it("answers 404 when deactivating or activating an unknown product", async () => {
      await asAdmin(http().delete(`/api/admin/products/${MISSING_ID}`)).expect(
        404,
      );
      await asAdmin(
        http().post(`/api/admin/products/${MISSING_ID}/activate`),
      ).expect(404);
    });
  });

  describe("categories", () => {
    it("lists the categories", async () => {
      const res = await asAdmin(http().get("/api/admin/categories")).expect(
        200,
      );
      expect(res.body.map((c: { id: string }) => c.id)).toEqual([
        "comidas",
        "postres",
        "arreglos",
      ]);
    });

    it("patches only the provided fields", async () => {
      const before = await http().get("/api/categories").expect(200);
      const original = before.body.find(
        (c: { id: string }) => c.id === "postres",
      );
      const res = await asAdmin(
        http().patch("/api/admin/categories/postres").send({ name: "Dulces" }),
      ).expect(200);
      expect(res.body).toEqual({ ...original, name: "Dulces" });
      const pub = await http().get("/api/categories").expect(200);
      expect(
        pub.body.find((c: { id: string }) => c.id === "postres").name,
      ).toBe("Dulces");
    });

    it("answers 404 for an unknown category and 400 for an empty or invalid body, changing nothing", async () => {
      const before = await snapshot(dataSource);
      await asAdmin(
        http().patch("/api/admin/categories/bebidas").send({ name: "X" }),
      ).expect(404);
      await asAdmin(
        http().patch("/api/admin/categories/postres").send({}),
      ).expect(400);
      await asAdmin(
        http().patch("/api/admin/categories/postres").send({ name: "" }),
      ).expect(400);
      expect(await snapshot(dataSource)).toBe(before);
    });
  });

  describe("orders", () => {
    it("lists newest first with pagination", async () => {
      await seedOrders();
      const first = await asAdmin(
        http().get("/api/admin/orders?pageSize=2"),
      ).expect(200);
      expect(first.body).toMatchObject({ total: 3, page: 1, pageSize: 2 });
      expect(
        first.body.items.map((o: { customerName: string }) => o.customerName),
      ).toEqual(["Carla Ruiz", "Beto Díaz"]);
      for (const item of first.body.items) {
        expect(orderRequestSchema.safeParse(item).success).toBe(true);
        expect(item.productSlug).toBe("tarta-de-chocolate");
      }
      const second = await asAdmin(
        http().get("/api/admin/orders?pageSize=2&page=2"),
      ).expect(200);
      expect(
        second.body.items.map((o: { customerName: string }) => o.customerName),
      ).toEqual(["Ana Pérez"]);
      const beyond = await asAdmin(
        http().get("/api/admin/orders?pageSize=2&page=9"),
      ).expect(200);
      expect(beyond.body).toMatchObject({ items: [], total: 3, page: 9 });
    });

    it("filters by status", async () => {
      await seedOrders();
      const res = await asAdmin(
        http().get("/api/admin/orders?status=pending"),
      ).expect(200);
      expect(res.body.total).toBe(2);
      expect(
        res.body.items.every((o: { status: string }) => o.status === "pending"),
      ).toBe(true);
    });

    it("rejects invalid query parameters with 400", async () => {
      await asAdmin(http().get("/api/admin/orders?pageSize=101")).expect(400);
      await asAdmin(http().get("/api/admin/orders?page=0")).expect(400);
      await asAdmin(http().get("/api/admin/orders?status=bogus")).expect(400);
    });

    it("updates the status of a request", async () => {
      const [id] = await seedOrders();
      const res = await asAdmin(
        http().patch(`/api/admin/orders/${id}`).send({ status: "delivered" }),
      ).expect(200);
      expect(res.body).toMatchObject({
        id,
        status: "delivered",
        productSlug: "tarta-de-chocolate",
      });
      const rows = await dataSource.query(
        "SELECT status FROM order_requests WHERE id = $1",
        [id],
      );
      expect(rows[0].status).toBe("delivered");
    });

    it("rejects an invalid status (400) or unknown id (404) and changes nothing", async () => {
      const [id] = await seedOrders();
      const before = await snapshot(dataSource);
      await asAdmin(
        http().patch(`/api/admin/orders/${id}`).send({ status: "shipped" }),
      ).expect(400);
      await asAdmin(http().patch(`/api/admin/orders/${id}`)).expect(400);
      await asAdmin(
        http()
          .patch(`/api/admin/orders/${MISSING_ID}`)
          .send({ status: "delivered" }),
      ).expect(404);
      await asAdmin(
        http().patch("/api/admin/orders/nope").send({ status: "delivered" }),
      ).expect(404);
      expect(await snapshot(dataSource)).toBe(before);
    });
  });
});
