import { describe, expect, it, vi } from "vitest";
import type { ImageUploadSignature, Product } from "@ankari/contracts";
import { sessionCookieOptions } from "./admin-cookie";
import {
  AdminApiError,
  MESSAGES,
  actionError,
  describeAdminError,
  errorFromResponse,
  parseFieldErrors,
} from "./admin-errors";
import {
  buildProductInput,
  emptyProductForm,
  formDataToValues,
  parseLines,
  parseNumber,
  productToFormValues,
  slugify,
  type ProductFormValues,
} from "./admin-product-form";
import {
  buildUploadFormData,
  isHttpUrl,
  uploadToCloudinary,
  validateImageFile,
} from "./cloudinary-upload";

const valid: ProductFormValues = {
  ...emptyProductForm,
  slug: "torta-de-limon",
  name: "Torta de limón",
  category: "postres",
  description: "Torta suave",
  detail: "Torta de limón con merengue",
  includes: "Merengue\n\n  Base de galleta  \r\nLimón",
  notes: "Por encargo",
  price: "45,50",
  unit: "porción",
  occasions: ["regalo", "cumpleanos"],
  images: ["https://res.cloudinary.com/x/a.jpg"],
};

describe("slugify", () => {
  it("removes accents, spaces and symbols", () => {
    expect(slugify("  Torta de Limón & Merengue! ")).toBe(
      "torta-de-limon-merengue",
    );
    expect(slugify("Ñoquis  ¡Caseros!")).toBe("noquis-caseros");
  });

  it("returns an empty string when nothing usable remains", () => {
    expect(slugify("¡¿?!")).toBe("");
  });
});

describe("line and number parsing", () => {
  it("splits textareas into trimmed non-empty lines", () => {
    expect(parseLines("a\r\n\n  b  \n")).toEqual(["a", "b"]);
    expect(parseLines("")).toEqual([]);
  });

  it("accepts comma decimals and rejects junk", () => {
    expect(parseNumber("12,5")).toBe(12.5);
    expect(parseNumber(" 7 ")).toBe(7);
    expect(parseNumber("")).toBeUndefined();
    expect(parseNumber("abc")).toBeUndefined();
  });
});

describe("buildProductInput", () => {
  it("maps form values to a product input", () => {
    const result = buildProductInput(valid);
    expect(result).toEqual({
      ok: true,
      input: {
        slug: "torta-de-limon",
        name: "Torta de limón",
        category: "postres",
        description: "Torta suave",
        detail: "Torta de limón con merengue",
        includes: ["Merengue", "Base de galleta", "Limón"],
        notes: ["Por encargo"],
        price: 45.5,
        unit: "porción",
        images: ["https://res.cloudinary.com/x/a.jpg"],
        occasions: ["regalo", "cumpleanos"],
      },
    });
  });

  it("keeps an optional comparePrice and favorite", () => {
    const result = buildProductInput({
      ...valid,
      comparePrice: "60",
      favorite: true,
    });
    expect(result.ok && result.input).toMatchObject({
      comparePrice: 60,
      favorite: true,
    });
  });

  it("omits an empty comparePrice", () => {
    const result = buildProductInput(valid);
    expect(result.ok && "comparePrice" in result.input).toBe(false);
  });

  it("reports field errors for invalid values", () => {
    const result = buildProductInput({
      ...valid,
      name: "",
      price: "0",
      images: [],
      comparePrice: "10",
      slug: "Slug Malo",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(Object.keys(result.fieldErrors).sort()).toEqual(
        ["images", "name", "price", "slug"].sort(),
      );
    }
  });

  it("flags comparePrice not above price and unparsable comparePrice", () => {
    const low = buildProductInput({ ...valid, comparePrice: "10" });
    expect(low.ok === false && low.fieldErrors.comparePrice).toBeTruthy();
    const junk = buildProductInput({ ...valid, comparePrice: "abc" });
    expect(junk.ok === false && junk.fieldErrors.comparePrice).toBeTruthy();
  });
});

describe("form data mapping", () => {
  it("reads repeated fields in order and the favorite checkbox", () => {
    const data = new FormData();
    data.set("name", "Flan");
    data.append("occasions", "regalo");
    data.append("occasions", "compartir");
    data.append("images", " /a.jpg ");
    data.append("images", "");
    data.append("images", "/b.jpg");
    data.set("favorite", "on");
    const values = formDataToValues(data);
    expect(values).toMatchObject({
      name: "Flan",
      occasions: ["regalo", "compartir"],
      images: ["/a.jpg", "/b.jpg"],
      favorite: true,
      price: "",
    });
    expect(formDataToValues(new FormData()).favorite).toBe(false);
  });

  it("round-trips a product through form values", () => {
    const product: Product = {
      id: "1",
      slug: "flan",
      name: "Flan",
      category: "postres",
      description: "d",
      detail: "dd",
      includes: ["a", "b"],
      notes: [],
      price: 10,
      comparePrice: 12,
      unit: "u",
      images: ["/a.jpg"],
      occasions: ["regalo"],
      favorite: true,
    };
    const values = productToFormValues(product);
    expect(values.includes).toBe("a\nb");
    const { id: _id, ...expected } = product;
    void _id;
    expect(buildProductInput(values)).toEqual({ ok: true, input: expected });
  });
});

describe("API error mapping", () => {
  it("maps statuses to typed errors", () => {
    expect(errorFromResponse(400, {}).kind).toBe("invalid");
    expect(errorFromResponse(401, {}).kind).toBe("unauthorized");
    expect(errorFromResponse(404, {}).kind).toBe("not-found");
    expect(errorFromResponse(409, {}).kind).toBe("conflict");
    expect(errorFromResponse(429, {}).kind).toBe("throttled");
    expect(errorFromResponse(503, {}).kind).toBe("unavailable");
    expect(errorFromResponse(500, {}).kind).toBe("unknown");
  });

  it("extracts per-field errors from a 400 body", () => {
    const body = { detail: "x", errors: { price: ["a", "b"], name: ["c"] } };
    expect(parseFieldErrors(body)).toEqual({ price: "a b", name: "c" });
    expect(errorFromResponse(400, body).fieldErrors).toEqual({
      price: "a b",
      name: "c",
    });
    expect(parseFieldErrors(null)).toEqual({});
    expect(parseFieldErrors({ errors: 3 })).toEqual({});
  });

  it("flags the slug on a 409 conflict", () => {
    expect(errorFromResponse(409, {}).fieldErrors.slug).toBe(MESSAGES.conflict);
  });

  it("describes errors in Spanish depending on context", () => {
    const unauthorized = errorFromResponse(401, null);
    expect(describeAdminError(unauthorized, "login")).toBe(
      "Credenciales inválidas.",
    );
    expect(describeAdminError(unauthorized)).toBe(MESSAGES.session);
    expect(describeAdminError(errorFromResponse(429, null), "login")).toBe(
      MESSAGES.throttled,
    );
    const unavailable = errorFromResponse(503, null);
    expect(describeAdminError(unavailable, "upload")).toContain(
      "Configura Cloudinary",
    );
    expect(describeAdminError(unavailable)).toBe(MESSAGES.unavailable);
    expect(describeAdminError(new Error("boom"))).toBe(MESSAGES.unknown);
    expect(describeAdminError(new AdminApiError("network", 0, "x"))).toBe(
      MESSAGES.network,
    );
  });

  it("builds a serializable action state", () => {
    expect(actionError(errorFromResponse(409, null))).toEqual({
      ok: false,
      message: MESSAGES.conflict,
      fieldErrors: { slug: MESSAGES.conflict },
    });
    expect(actionError(new Error("x"))).toEqual({
      ok: false,
      message: MESSAGES.unknown,
      fieldErrors: {},
    });
  });
});

describe("Cloudinary upload", () => {
  const signature: ImageUploadSignature = {
    uploadUrl: "https://api.cloudinary.com/v1_1/demo/image/upload",
    apiKey: "key",
    timestamp: 1700000000,
    signature: "sig",
    folder: "ankari",
  };

  it("builds the signed form data", () => {
    const file = new Blob(["x"], { type: "image/png" });
    const data = buildUploadFormData(file, signature);
    expect(data.get("api_key")).toBe("key");
    expect(data.get("timestamp")).toBe("1700000000");
    expect(data.get("signature")).toBe("sig");
    expect(data.get("folder")).toBe("ankari");
    expect(data.get("file")).toBeInstanceOf(Blob);
  });

  it("posts to uploadUrl and returns secure_url", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ secure_url: "https://res.cloudinary.com/demo/a.jpg" }),
    );
    const url = await uploadToCloudinary(
      new Blob(["x"]),
      signature,
      fetchImpl as unknown as typeof fetch,
    );
    expect(url).toBe("https://res.cloudinary.com/demo/a.jpg");
    expect(fetchImpl).toHaveBeenCalledWith(
      signature.uploadUrl,
      expect.objectContaining({ method: "POST", body: expect.any(FormData) }),
    );
  });

  it("throws when Cloudinary rejects the upload", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ error: { message: "bad" } }, { status: 400 }),
    );
    await expect(
      uploadToCloudinary(
        new Blob(["x"]),
        signature,
        fetchImpl as unknown as typeof fetch,
      ),
    ).rejects.toThrow("Cloudinary");
  });

  it("validates files and pasted URLs", () => {
    expect(validateImageFile({ type: "image/png", size: 10 })).toBeNull();
    expect(validateImageFile({ type: "text/plain", size: 10 })).toMatch(
      /imagen/,
    );
    expect(
      validateImageFile({ type: "image/png", size: 11 * 1024 * 1024 }),
    ).toMatch(/10 MB/);
    expect(isHttpUrl("https://a.com/x.jpg")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("nope")).toBe(false);
  });
});

describe("sessionCookieOptions", () => {
  const now = Date.parse("2026-01-01T00:00:00.000Z");

  it("lives until the token expires and is httpOnly/lax", () => {
    expect(sessionCookieOptions("2026-01-01T01:00:00.000Z", now, true)).toEqual(
      {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 3600,
      },
    );
    expect(
      sessionCookieOptions("2026-01-01T01:00:00.000Z", now, false).secure,
    ).toBe(false);
  });

  it("never returns a negative maxAge", () => {
    expect(sessionCookieOptions("2025-01-01T00:00:00.000Z", now).maxAge).toBe(
      0,
    );
    expect(sessionCookieOptions("garbage", now).maxAge).toBe(0);
  });
});
