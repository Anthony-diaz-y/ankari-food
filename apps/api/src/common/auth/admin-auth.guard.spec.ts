import { UnauthorizedException, type ExecutionContext } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import {
  TEST_ADMIN_EMAIL,
  TEST_AUTH_SECRET,
} from "../../../test/admin-fixtures";
import { loadConfig } from "../config/app-config";
import { AdminAuthGuard, type AdminRequest } from "./admin-auth.guard";
import { signSession } from "./session-token";

const config = loadConfig(process.env);
const guard = new AdminAuthGuard(config);

function run(authorization?: string): AdminRequest {
  const request = {
    headers: authorization === undefined ? {} : { authorization },
  } as AdminRequest;
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
  guard.canActivate(context);
  return request;
}

const valid = (
  overrides: { email?: string; secret?: string; ttl?: number } = {},
) =>
  signSession(
    { email: overrides.email ?? TEST_ADMIN_EMAIL },
    overrides.secret ?? TEST_AUTH_SECRET,
    overrides.ttl ?? 3600,
  ).token;

describe("AdminAuthGuard", () => {
  it("accepts a valid bearer token and exposes the session", () => {
    expect(run(`Bearer ${valid()}`).adminSession?.email).toBe(TEST_ADMIN_EMAIL);
  });

  it.each([
    ["no header", undefined],
    ["empty header", ""],
    ["wrong scheme", `Basic ${valid()}`],
    ["token without scheme", valid()],
    ["bearer without token", "Bearer "],
    ["garbage token", "Bearer abc.def"],
    ["wrong secret", `Bearer ${valid({ secret: "z".repeat(40) })}`],
    ["expired token", `Bearer ${valid({ ttl: -10 })}`],
    ["other admin e-mail", `Bearer ${valid({ email: "other@ankari.test" })}`],
  ])("refuses %s with a generic 401", (_name, header) => {
    let error: unknown;
    try {
      run(header);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).getResponse()).toMatchObject({
      message: "No autorizado",
    });
  });
});
