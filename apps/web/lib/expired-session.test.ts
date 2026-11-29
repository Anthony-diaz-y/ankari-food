import { describe, expect, it } from "vitest";
import { expiredSessionDecision } from "./expired-session";

describe("expiredSessionDecision", () => {
  it("clears the cookie only when the API rejected the token", () => {
    expect(expiredSessionDecision(401)).toBe("clear");
  });

  it("keeps a session the API still accepts, so a crafted link cannot log out", () => {
    expect(expiredSessionDecision(200)).toBe("keep-valid");
  });

  it("keeps the cookie when the API cannot be reached or fails", () => {
    expect(expiredSessionDecision(null)).toBe("keep");
    expect(expiredSessionDecision(503)).toBe("keep");
    expect(expiredSessionDecision(429)).toBe("keep");
  });
});
