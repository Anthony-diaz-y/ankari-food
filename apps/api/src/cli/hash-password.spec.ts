import { describe, expect, it } from "vitest";
import { verifyPassword } from "../common/auth/password";
import { hashFromInput } from "./hash-password";

describe("hash-password CLI core", () => {
  it("hashes the input without its trailing newline", async () => {
    const hash = await hashFromInput("a long enough password\r\n");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(hash).not.toContain("a long enough password");
    expect(await verifyPassword(hash, "a long enough password")).toBe(true);
  });

  it("rejects an empty or too short password", async () => {
    await expect(hashFromInput("\n")).rejects.toThrow(/at least 12/);
    await expect(hashFromInput("short")).rejects.toThrow(/at least 12/);
  });
});
