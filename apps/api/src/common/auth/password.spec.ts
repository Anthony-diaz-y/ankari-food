import { describe, expect, it } from "vitest";
import {
  TEST_ADMIN_PASSWORD,
  TEST_ADMIN_PASSWORD_HASH,
} from "../../../test/admin-fixtures";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "./password";

describe("password", () => {
  it("hashes with argon2id and verifies the right password only", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(hash, "correct horse battery")).toBe(true);
    expect(await verifyPassword(hash, "wrong")).toBe(false);
  });

  it("verifies the test fixture hash", async () => {
    expect(
      await verifyPassword(TEST_ADMIN_PASSWORD_HASH, TEST_ADMIN_PASSWORD),
    ).toBe(true);
  });

  it("returns false (never throws) for a malformed stored hash", async () => {
    expect(await verifyPassword("not-a-hash", "x")).toBe(false);
    expect(await verifyPassword("", "x")).toBe(false);
  });

  it("ships a dummy hash that is a valid argon2id hash", async () => {
    expect(DUMMY_PASSWORD_HASH.startsWith("$argon2id$")).toBe(true);
    expect(await verifyPassword(DUMMY_PASSWORD_HASH, TEST_ADMIN_PASSWORD)).toBe(
      false,
    );
  });
});
