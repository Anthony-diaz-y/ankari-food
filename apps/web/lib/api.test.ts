import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fallbackCategories,
  fallbackOccasions,
  fallbackProducts,
} from "./fallback-catalog";
import {
  loadCategories,
  loadOccasions,
  loadProduct,
  loadProducts,
} from "./api";

const API = "http://api.test/api";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

let warn: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("api fallback", () => {
  it("uses the bundled catalog without calling fetch when the URL is unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const products = await loadProducts();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(products).toEqual({ data: fallbackProducts, fallback: true });
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it("falls back when fetch rejects", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("ECONNREFUSED")),
    );

    expect(await loadCategories()).toEqual({
      data: fallbackCategories,
      fallback: true,
    });
    expect(await loadOccasions()).toEqual({
      data: fallbackOccasions,
      fallback: true,
    });
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it("falls back on a non-2xx response", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({}, 500)));

    expect((await loadProducts()).fallback).toBe(true);
  });

  it("falls back when the payload does not match the contract", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(json([{ id: "x", name: "incomplete" }])),
    );

    expect(await loadProducts()).toEqual({
      data: fallbackProducts,
      fallback: true,
    });
  });
});

describe("api happy path", () => {
  it("returns validated API data and strips trailing slashes from the URL", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", `${API}///`);
    const fetchMock = vi.fn().mockResolvedValue(json([fallbackProducts[0]]));
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadProducts();

    expect(result).toEqual({ data: [fallbackProducts[0]], fallback: false });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API}/products`);
    expect(warn).not.toHaveBeenCalled();
  });

  it("loads a single product by slug", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    const fetchMock = vi.fn().mockResolvedValue(json(fallbackProducts[1]));
    vi.stubGlobal("fetch", fetchMock);

    const result = await loadProduct(fallbackProducts[1].slug);

    expect(result).toEqual({ data: fallbackProducts[1], fallback: false });
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API}/products/${fallbackProducts[1].slug}`,
    );
  });

  it("returns null (not the fallback) when the API answers 404", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({}, 404)));

    expect(await loadProduct(fallbackProducts[0].slug)).toEqual({
      data: null,
      fallback: false,
    });
  });

  it("falls back to the bundled product when the API is down", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", API);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));

    expect(await loadProduct(fallbackProducts[0].slug)).toEqual({
      data: fallbackProducts[0],
      fallback: true,
    });
    expect((await loadProduct("no-existe")).data).toBeNull();
  });
});
