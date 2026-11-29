import type { INestApplication } from "@nestjs/common";
import {
  adminSessionSchema,
  imageUploadSignatureSchema,
} from "@ankari/contracts";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { signSession } from "../src/common/auth/session-token";
import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD,
  TEST_AUTH_SECRET,
} from "./admin-fixtures";
import { CLOUDINARY_ENV, createAdminHttpApp, type CallLog } from "./admin-app";

// No database: real controllers, guard and login with the catalog/orders services stubbed.
const ID = "00000000-0000-4000-8000-000000000000";
const bearer = (token: string) => `Bearer ${token}`;
const validToken = () =>
  signSession({ email: TEST_ADMIN_EMAIL }, TEST_AUTH_SECRET, 3600).token;

const protectedRoutes: [string, string][] = [
  ["get", "/api/admin/auth/me"],
  ["get", "/api/admin/products"],
  ["get", `/api/admin/products/${ID}`],
  ["post", "/api/admin/products"],
  ["put", `/api/admin/products/${ID}`],
  ["delete", `/api/admin/products/${ID}`],
  ["post", `/api/admin/products/${ID}/activate`],
  ["get", "/api/admin/categories"],
  ["patch", "/api/admin/categories/postres"],
  ["get", "/api/admin/orders"],
  ["patch", `/api/admin/orders/${ID}`],
  ["post", "/api/admin/uploads/signature"],
];

describe("admin HTTP layer (no database)", () => {
  let app: INestApplication;
  let calls: CallLog;

  beforeAll(async () => {
    ({ app, calls } = await createAdminHttpApp({ cloudinary: true }));
  });
  afterAll(async () => {
    await app?.close();
  });

  const http = () => request(app.getHttpServer());
  type Verb = "get" | "post" | "put" | "patch" | "delete";
  const call = (verb: string, path: string) => http()[verb as Verb](path);

  describe("POST /api/admin/auth/login", () => {
    it("answers 200 with a session that matches the contract and works as a bearer token", async () => {
      const res = await http()
        .post("/api/admin/auth/login")
        .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD })
        .expect(200);
      const session = adminSessionSchema.parse(res.body);
      expect(session.email).toBe(TEST_ADMIN_EMAIL);
      expect(Date.parse(session.expiresAt)).toBeGreaterThan(Date.now());
      expect(res.headers["set-cookie"]).toBeUndefined();

      const me = await http()
        .get("/api/admin/auth/me")
        .set("Authorization", bearer(session.token))
        .expect(200);
      expect(me.body).toEqual({
        email: TEST_ADMIN_EMAIL,
        expiresAt: session.expiresAt,
      });
    });

    it("answers the same generic 401 for a wrong password and an unknown e-mail", async () => {
      const wrongPassword = await http()
        .post("/api/admin/auth/login")
        .send({ email: TEST_ADMIN_EMAIL, password: "wrong" })
        .expect(401);
      const unknownEmail = await http()
        .post("/api/admin/auth/login")
        .send({ email: "nobody@ankari.test", password: TEST_ADMIN_PASSWORD })
        .expect(401);
      expect(wrongPassword.body).toEqual({ detail: "Credenciales inválidas" });
      expect(unknownEmail.body).toEqual(wrongPassword.body);
    });

    it("answers 400 with the shared validation shape for an invalid body", async () => {
      const res = await http()
        .post("/api/admin/auth/login")
        .send({ email: "nope", password: "" })
        .expect(400);
      expect(res.body.detail).toBe("Validation failed");
      expect(Object.keys(res.body.errors).sort()).toEqual([
        "email",
        "password",
      ]);
      await http().post("/api/admin/auth/login").expect(400);
    });
  });

  describe("authentication guard", () => {
    it.each(protectedRoutes)(
      "%s %s refuses a missing token",
      async (verb, path) => {
        const res = await call(verb, path).send({}).expect(401);
        expect(res.body).toEqual({ detail: "No autorizado" });
      },
    );

    it.each(protectedRoutes)(
      "%s %s refuses a bad token",
      async (verb, path) => {
        for (const token of [
          "garbage",
          validToken().slice(0, -2) + "xx",
          signSession({ email: TEST_ADMIN_EMAIL }, "z".repeat(40), 3600).token,
          signSession({ email: TEST_ADMIN_EMAIL }, TEST_AUTH_SECRET, -5).token,
        ]) {
          const res = await call(verb, path)
            .set("Authorization", bearer(token))
            .send({})
            .expect(401);
          expect(res.body).toEqual({ detail: "No autorizado" });
        }
      },
    );

    it("refused requests never reach the services", () => {
      expect(calls).toEqual([]);
    });

    it("lets a valid token through to the handlers", async () => {
      await http()
        .get("/api/admin/products")
        .set("Authorization", bearer(validToken()))
        .expect(200);
      expect(calls).toEqual(["catalog.listProducts"]);
    });

    it("does not accept the token as a cookie", async () => {
      await http()
        .get("/api/admin/auth/me")
        .set("Cookie", `token=${validToken()}`)
        .expect(401);
    });
  });

  describe("POST /api/admin/uploads/signature", () => {
    it("returns the signed parameters and never the secret", async () => {
      const res = await http()
        .post("/api/admin/uploads/signature")
        .set("Authorization", bearer(validToken()))
        .expect(200);
      const parsed = imageUploadSignatureSchema.parse(res.body);
      expect(parsed.uploadUrl).toBe(
        "https://api.cloudinary.com/v1_1/demo-cloud/image/upload",
      );
      expect(parsed.folder).toBe("ankari/products");
      expect(JSON.stringify(res.body)).not.toContain(
        CLOUDINARY_ENV.ANKARI_CLOUDINARY_API_SECRET,
      );
    });
  });
});

describe("admin uploads without Cloudinary", () => {
  it("answers 503 with a clear message", async () => {
    const { app } = await createAdminHttpApp();
    try {
      const res = await request(app.getHttpServer())
        .post("/api/admin/uploads/signature")
        .set("Authorization", bearer(validToken()))
        .expect(503);
      expect(res.body.detail).toMatch(/not configured/);
    } finally {
      await app.close();
    }
  });
});

describe("POST /api/admin/auth/login throttling", () => {
  it("answers 429 once the per-IP limit is exceeded, even for the right credentials", async () => {
    const { app } = await createAdminHttpApp({ loginLimit: 3 });
    try {
      const server = app.getHttpServer();
      for (let i = 0; i < 3; i++) {
        await request(server)
          .post("/api/admin/auth/login")
          .send({ email: TEST_ADMIN_EMAIL, password: "wrong" })
          .expect(401);
      }
      const blocked = await request(server)
        .post("/api/admin/auth/login")
        .send({ email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD });
      expect(blocked.status).toBe(429);
      expect(blocked.body.detail).toBeDefined();
      expect(blocked.body.token).toBeUndefined();
    } finally {
      await app.close();
    }
  });

  it("does not throttle the guarded routes", async () => {
    const { app } = await createAdminHttpApp({ loginLimit: 1 });
    try {
      for (let i = 0; i < 4; i++) {
        await request(app.getHttpServer())
          .get("/api/admin/auth/me")
          .set("Authorization", bearer(validToken()))
          .expect(200);
      }
    } finally {
      await app.close();
    }
  });
});
