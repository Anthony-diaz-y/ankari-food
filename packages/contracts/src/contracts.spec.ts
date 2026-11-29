import { describe, expect, it } from "vitest";
import {
  categoryIds,
  occasionIds,
  orderRequestInputSchema,
  orderStatuses,
  productInputSchema,
  productSchema,
} from "./index";

const validProduct = {
  id: "3f1c7a52-2b8e-4c1a-9a51-0f4c2b7d9e10",
  slug: "tarta-frutos-rojos",
  name: "Tarta de frutos rojos",
  category: "postres",
  description: "Base de masa sablé con crema pastelera.",
  detail: "Ideal para 12 porciones.",
  includes: ["Tarta de 24 cm"],
  notes: ["Pedir con 48 h de anticipación"],
  price: 320,
  comparePrice: 360,
  unit: "unidad",
  images: ["/images/tarta.jpg"],
  occasions: ["cumpleanos", "celebracion"],
  favorite: true,
};

describe("catalog enums", () => {
  it("keeps the categories and occasions the frontend already designs", () => {
    expect(categoryIds).toEqual(["comidas", "postres", "arreglos"]);
    expect(occasionIds).toEqual([
      "regalo",
      "cumpleanos",
      "celebracion",
      "compartir",
      "desayuno",
    ]);
  });

  it("defines the order request lifecycle", () => {
    expect(orderStatuses).toEqual([
      "pending",
      "confirmed",
      "delivered",
      "cancelled",
    ]);
  });
});

describe("productSchema", () => {
  it("accepts a complete product", () => {
    expect(productSchema.parse(validProduct)).toEqual(validProduct);
  });

  it("accepts a product without the optional fields", () => {
    const { comparePrice: _c, favorite: _f, ...minimal } = validProduct;
    expect(productSchema.safeParse(minimal).success).toBe(true);
  });

  it("rejects an unknown category", () => {
    expect(
      productSchema.safeParse({ ...validProduct, category: "bebidas" }).success,
    ).toBe(false);
  });

  it("rejects a non-positive price", () => {
    expect(productSchema.safeParse({ ...validProduct, price: 0 }).success).toBe(
      false,
    );
  });

  it("rejects a slug that is not kebab-case", () => {
    expect(
      productSchema.safeParse({ ...validProduct, slug: "Tarta Roja" }).success,
    ).toBe(false);
  });
});

describe("productInputSchema", () => {
  it("is the product without its server-generated id", () => {
    const { id: _id, ...input } = validProduct;
    expect(productInputSchema.parse(input)).toEqual(input);
  });

  it("rejects a compare price that is not greater than the price", () => {
    const { id: _id, ...input } = validProduct;
    expect(
      productInputSchema.safeParse({ ...input, comparePrice: 320 }).success,
    ).toBe(false);
  });

  it("requires at least one image", () => {
    const { id: _id, ...input } = validProduct;
    expect(productInputSchema.safeParse({ ...input, images: [] }).success).toBe(
      false,
    );
  });
});

describe("orderRequestInputSchema", () => {
  const validOrder = {
    customerName: "María Quispe",
    phone: "+51 987 654 321",
    productSlug: "tarta-frutos-rojos",
    quantity: 2,
    desiredDate: "2026-12-24",
    notes: "Sin nueces, por favor.",
  };

  it("accepts a valid request and trims the name", () => {
    const parsed = orderRequestInputSchema.parse({
      ...validOrder,
      customerName: "  María Quispe ",
    });
    expect(parsed.customerName).toBe("María Quispe");
  });

  it("normalizes a Peruvian mobile number to digits with country code", () => {
    expect(orderRequestInputSchema.parse(validOrder).phone).toBe("51987654321");
    expect(
      orderRequestInputSchema.parse({ ...validOrder, phone: "987654321" })
        .phone,
    ).toBe("51987654321");
  });

  it("rejects a phone that is not a Peruvian mobile", () => {
    expect(
      orderRequestInputSchema.safeParse({ ...validOrder, phone: "12345" })
        .success,
    ).toBe(false);
    expect(
      orderRequestInputSchema.safeParse({ ...validOrder, phone: "014567890" })
        .success,
    ).toBe(false);
  });

  it("makes notes optional", () => {
    const { notes: _n, ...withoutNotes } = validOrder;
    expect(orderRequestInputSchema.safeParse(withoutNotes).success).toBe(true);
  });

  it("rejects quantities outside 1-50", () => {
    expect(
      orderRequestInputSchema.safeParse({ ...validOrder, quantity: 0 }).success,
    ).toBe(false);
    expect(
      orderRequestInputSchema.safeParse({ ...validOrder, quantity: 51 })
        .success,
    ).toBe(false);
    expect(
      orderRequestInputSchema.safeParse({ ...validOrder, quantity: 1.5 })
        .success,
    ).toBe(false);
  });

  it("rejects a malformed date", () => {
    expect(
      orderRequestInputSchema.safeParse({
        ...validOrder,
        desiredDate: "24/12/2026",
      }).success,
    ).toBe(false);
  });

  it("rejects notes longer than 500 characters", () => {
    expect(
      orderRequestInputSchema.safeParse({
        ...validOrder,
        notes: "a".repeat(501),
      }).success,
    ).toBe(false);
  });
});
