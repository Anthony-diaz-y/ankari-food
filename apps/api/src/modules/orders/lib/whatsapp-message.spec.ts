import { describe, expect, it } from "vitest";
import { buildWhatsappMessage, buildWhatsappUrl } from "./whatsapp-message";

const base = {
  customerName: "Ana Pérez",
  productName: "Tarta de chocolate",
  quantity: 2,
  desiredDate: "2026-06-15",
  notes: undefined as string | null | undefined,
};

describe("buildWhatsappMessage", () => {
  it("includes product, quantity, readable date and customer name", () => {
    expect(buildWhatsappMessage(base)).toBe(
      "Hola Ankari Food, quisiera encargar 2 x Tarta de chocolate para el 15 de junio de 2026. Mi nombre es Ana Pérez.",
    );
  });

  it("appends the notes when present", () => {
    expect(buildWhatsappMessage({ ...base, notes: "Sin frutos secos" })).toBe(
      "Hola Ankari Food, quisiera encargar 2 x Tarta de chocolate para el 15 de junio de 2026. Mi nombre es Ana Pérez. Notas: Sin frutos secos",
    );
  });

  it("ignores empty or null notes", () => {
    expect(buildWhatsappMessage({ ...base, notes: "" })).not.toContain("Notas");
    expect(buildWhatsappMessage({ ...base, notes: null })).not.toContain(
      "Notas",
    );
  });
});

describe("buildWhatsappUrl", () => {
  it("targets the configured number with the URL-encoded text", () => {
    const url = buildWhatsappUrl("51940343901", "Hola & chau? 50%");
    expect(url).toBe(
      "https://wa.me/51940343901?text=Hola%20%26%20chau%3F%2050%25",
    );
  });
});
