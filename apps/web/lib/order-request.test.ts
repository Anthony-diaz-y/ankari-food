import { describe, expect, it, vi } from "vitest";
import {
  buildOrderPayload,
  fieldMessages,
  limaToday,
  submitOrderRequest,
  THROTTLED_MESSAGE,
  type OrderFormValues,
  type OrderPayload,
} from "./order-request";

const valid: OrderFormValues = {
  customerName: "  Ana Pérez ",
  phone: "+51 940-343-901",
  quantity: "2",
  desiredDate: "2030-01-15",
  notes: "  Sin nueces  ",
};

const API = "http://api.test/api";

const payload = (): OrderPayload => {
  const built = buildOrderPayload("tarta-frutos-rojos", valid);
  if (!built.ok) throw new Error("expected valid payload");
  return built.payload;
};

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status });

const submit = (response: Response | Error) =>
  submitOrderRequest(
    API,
    payload(),
    response instanceof Error
      ? vi.fn().mockRejectedValue(response)
      : vi.fn().mockResolvedValue(response),
  );

describe("buildOrderPayload", () => {
  it("normalizes the form into the contract payload", () => {
    expect(payload()).toEqual({
      customerName: "Ana Pérez",
      phone: "51940343901",
      productSlug: "tarta-frutos-rojos",
      quantity: 2,
      desiredDate: "2030-01-15",
      notes: "Sin nueces",
    });
  });

  it("omits empty notes", () => {
    const built = buildOrderPayload("x", { ...valid, notes: "   " });
    expect(built.ok && "notes" in built.payload).toBe(false);
  });

  it("maps every invalid field to a Spanish message", () => {
    const built = buildOrderPayload("x", {
      customerName: "A",
      phone: "123",
      quantity: "99",
      desiredDate: "",
      notes: "n".repeat(501),
    });

    expect(built).toEqual({
      ok: false,
      fieldErrors: {
        customerName: fieldMessages.customerName,
        phone: fieldMessages.phone,
        quantity: fieldMessages.quantity,
        desiredDate: fieldMessages.desiredDate,
        notes: fieldMessages.notes,
      },
    });
  });

  it("rejects an empty, fractional or zero quantity", () => {
    for (const quantity of ["", "1.5", "0"]) {
      expect(buildOrderPayload("x", { ...valid, quantity }).ok).toBe(false);
    }
  });
});

describe("submitOrderRequest", () => {
  it("posts JSON to /orders and maps 201 to success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      json(
        {
          id: "abc",
          whatsappUrl: "https://wa.me/51940343901?text=hola",
        },
        201,
      ),
    );

    const result = await submitOrderRequest(`${API}/`, payload(), fetchMock);

    expect(result).toEqual({
      status: "success",
      id: "abc",
      whatsappUrl: "https://wa.me/51940343901?text=hola",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/orders`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual(payload());
  });

  it("maps 400 to invalid with known field errors", async () => {
    const result = await submit(
      json(
        {
          message: "x",
          errors: [{ path: ["desiredDate"], message: "past" }],
        },
        400,
      ),
    );

    expect(result).toMatchObject({
      status: "invalid",
      fieldErrors: { desiredDate: fieldMessages.desiredDate },
    });
  });

  it("maps 400 without field details to a general invalid error", async () => {
    const result = await submit(json({ message: "Unknown product" }, 400));

    expect(result).toMatchObject({ status: "invalid", fieldErrors: {} });
  });

  it("maps 429 to the throttled message", async () => {
    expect(await submit(json({}, 429))).toEqual({
      status: "throttled",
      message: THROTTLED_MESSAGE,
    });
    expect(THROTTLED_MESSAGE).toBe("Demasiados intentos, espera un minuto");
  });

  it("maps a network failure to the network status", async () => {
    expect((await submit(new TypeError("Failed to fetch"))).status).toBe(
      "network",
    );
  });

  it("treats 500 and malformed 201 bodies as generic errors", async () => {
    expect((await submit(json({}, 500))).status).toBe("error");
    expect((await submit(json({ id: "1" }, 201))).status).toBe("error");
  });
});

describe("limaToday", () => {
  it("uses Lima time (UTC-5), not UTC", () => {
    expect(limaToday(new Date("2030-01-15T03:00:00Z"))).toBe("2030-01-14");
    expect(limaToday(new Date("2030-01-15T05:00:00Z"))).toBe("2030-01-15");
  });
});
