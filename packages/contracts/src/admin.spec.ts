import { describe, expect, it } from "vitest";
import {
  adminLoginInputSchema,
  adminOrderListQuerySchema,
  adminProductSchema,
  adminSessionSchema,
  categoryUpdateSchema,
  imageUploadSignatureSchema,
  orderStatusUpdateSchema,
} from "./index";

describe("adminLoginInputSchema", () => {
  it("accepts an email and password and lowercases the email", () => {
    expect(
      adminLoginInputSchema.parse({
        email: " Admin@Ankari.PE ",
        password: "s3cret-pass",
      }),
    ).toEqual({ email: "admin@ankari.pe", password: "s3cret-pass" });
  });

  it("rejects an invalid email or an empty password", () => {
    expect(
      adminLoginInputSchema.safeParse({ email: "nope", password: "x" }).success,
    ).toBe(false);
    expect(
      adminLoginInputSchema.safeParse({
        email: "admin@ankari.pe",
        password: "",
      }).success,
    ).toBe(false);
  });
});

describe("adminSessionSchema", () => {
  it("describes the bearer token returned by login", () => {
    const session = {
      token: "abc.def",
      expiresAt: "2026-12-01T10:00:00.000Z",
      email: "admin@ankari.pe",
    };
    expect(adminSessionSchema.parse(session)).toEqual(session);
  });
});

describe("adminProductSchema", () => {
  it("extends the public product with isActive and timestamps", () => {
    const product = {
      id: "p1",
      slug: "tarta",
      name: "Tarta",
      category: "postres",
      description: "d",
      detail: "d",
      includes: [],
      notes: [],
      price: 100,
      unit: "unidad",
      images: ["/images/tarta.jpg"],
      occasions: [],
      isActive: false,
      createdAt: "2026-11-29T10:00:00.000Z",
      updatedAt: "2026-11-29T10:00:00.000Z",
    };
    expect(adminProductSchema.parse(product)).toEqual(product);
    const { isActive: _a, ...withoutActive } = product;
    expect(adminProductSchema.safeParse(withoutActive).success).toBe(false);
  });
});

describe("categoryUpdateSchema", () => {
  it("allows editing name, description and image but not the id", () => {
    expect(categoryUpdateSchema.parse({ name: "Dulces" })).toEqual({
      name: "Dulces",
    });
    expect(categoryUpdateSchema.safeParse({}).success).toBe(false);
    expect(categoryUpdateSchema.parse({ id: "x", name: "Dulces" })).toEqual({
      name: "Dulces",
    });
  });
});

describe("orderStatusUpdateSchema", () => {
  it("accepts only known statuses", () => {
    expect(orderStatusUpdateSchema.parse({ status: "confirmed" })).toEqual({
      status: "confirmed",
    });
    expect(
      orderStatusUpdateSchema.safeParse({ status: "shipped" }).success,
    ).toBe(false);
  });
});

describe("adminOrderListQuerySchema", () => {
  it("defaults to the first page of 20 and coerces query strings", () => {
    expect(adminOrderListQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 20,
    });
    expect(
      adminOrderListQuerySchema.parse({
        page: "2",
        pageSize: "50",
        status: "pending",
      }),
    ).toEqual({ page: 2, pageSize: 50, status: "pending" });
  });

  it("caps the page size at 100", () => {
    expect(
      adminOrderListQuerySchema.safeParse({ pageSize: "101" }).success,
    ).toBe(false);
  });
});

describe("imageUploadSignatureSchema", () => {
  it("describes a signed direct upload to Cloudinary", () => {
    const signature = {
      uploadUrl: "https://api.cloudinary.com/v1_1/demo/image/upload",
      apiKey: "123",
      timestamp: 1764400000,
      signature: "abc",
      folder: "ankari/products",
    };
    expect(imageUploadSignatureSchema.parse(signature)).toEqual(signature);
  });
});
