import { UnauthorizedException } from "@nestjs/common";
import { describe, expect, it, vi } from "vitest";
import {
  TEST_ADMIN_EMAIL,
  TEST_ADMIN_PASSWORD,
  TEST_ADMIN_PASSWORD_HASH,
  TEST_AUTH_SECRET,
} from "../../../../test/admin-fixtures";
import {
  DUMMY_PASSWORD_HASH,
  verifyPassword,
} from "../../../common/auth/password";
import { verifySession } from "../../../common/auth/session-token";
import { loadConfig } from "../../../common/config/app-config";
import { AdminAuthService } from "./admin-auth.service";

const config = loadConfig(process.env);
const NOW = 1_800_000_000_000;

function service() {
  const verify = vi.fn(verifyPassword);
  return { verify, service: new AdminAuthService(config, verify) };
}

describe("AdminAuthService.login", () => {
  it("returns a signed session for the right credentials", async () => {
    const { service: auth, verify } = service();
    const session = await auth.login(
      { email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASSWORD },
      NOW,
    );
    expect(verify).toHaveBeenCalledWith(
      TEST_ADMIN_PASSWORD_HASH,
      TEST_ADMIN_PASSWORD,
    );
    expect(session.email).toBe(TEST_ADMIN_EMAIL);
    expect(session.expiresAt).toBe(new Date(NOW + 8 * 3600_000).toISOString());
    expect(verifySession(session.token, TEST_AUTH_SECRET, NOW)).toMatchObject({
      sub: "admin",
      email: TEST_ADMIN_EMAIL,
    });
  });

  it("matches the e-mail case-insensitively (the contract lowercases it)", async () => {
    const { service: auth } = service();
    const session = await auth.login({
      email: "  ADMIN@Ankari.Test ",
      password: TEST_ADMIN_PASSWORD,
    });
    expect(session.email).toBe(TEST_ADMIN_EMAIL);
  });

  it("rejects a wrong password with the generic message", async () => {
    const { service: auth } = service();
    await expect(
      auth.login({ email: TEST_ADMIN_EMAIL, password: "wrong" }),
    ).rejects.toThrow(new UnauthorizedException("Credenciales inválidas"));
  });

  it("still verifies against the dummy hash when the e-mail is unknown", async () => {
    const { service: auth, verify } = service();
    await expect(
      auth.login({
        email: "nobody@ankari.test",
        password: TEST_ADMIN_PASSWORD,
      }),
    ).rejects.toThrow(new UnauthorizedException("Credenciales inválidas"));
    expect(verify).toHaveBeenCalledTimes(1);
    expect(verify).toHaveBeenCalledWith(
      DUMMY_PASSWORD_HASH,
      TEST_ADMIN_PASSWORD,
    );
  });

  it("never issues a session for the right password with a wrong e-mail", async () => {
    // Even if the dummy hash happened to verify, the e-mail mismatch must still refuse.
    const verify = vi.fn(() => Promise.resolve(true));
    const auth = new AdminAuthService(config, verify);
    await expect(
      auth.login({ email: "nobody@ankari.test", password: "anything" }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it("answers the same 401 for wrong e-mail and wrong password", async () => {
    const { service: auth } = service();
    const failures = await Promise.all(
      [
        { email: "nobody@ankari.test", password: "x" },
        { email: TEST_ADMIN_EMAIL, password: "x" },
      ].map((body) =>
        auth.login(body).catch((error: UnauthorizedException) => error),
      ),
    );
    expect(failures[0]).toBeInstanceOf(UnauthorizedException);
    expect((failures[0] as UnauthorizedException).getResponse()).toEqual(
      (failures[1] as UnauthorizedException).getResponse(),
    );
  });

  it("rejects an invalid body with 400 field errors before verifying", async () => {
    const { service: auth, verify } = service();
    await expect(
      auth.login({ email: "nope", password: "" }),
    ).rejects.toMatchObject({
      status: 400,
    });
    expect(verify).not.toHaveBeenCalled();
  });
});
