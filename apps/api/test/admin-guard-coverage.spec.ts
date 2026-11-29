import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { AdminAuthGuard } from "../src/common/auth/admin-auth.guard";
import { controllers } from "./admin-app";

const GUARDS = "__guards__";
const ROUTE_PATH = "path";
const METHOD = "method";

/** Fail-closed audit: any new /admin route must carry the guard or be the explicit login exception. */
describe("admin route protection", () => {
  const routes = controllers.flatMap((controller) => {
    const base = Reflect.getMetadata(ROUTE_PATH, controller) as string;
    const classGuards = (Reflect.getMetadata(GUARDS, controller) ??
      []) as unknown[];
    return Object.getOwnPropertyNames(controller.prototype)
      .filter((name) => name !== "constructor")
      .map((name) => {
        const handler =
          controller.prototype[name as keyof typeof controller.prototype];
        const methodGuards = (Reflect.getMetadata(GUARDS, handler) ??
          []) as unknown[];
        return {
          route: `${base}/${Reflect.getMetadata(ROUTE_PATH, handler)}`,
          isRoute: Reflect.getMetadata(METHOD, handler) !== undefined,
          guarded: [...classGuards, ...methodGuards].includes(AdminAuthGuard),
        };
      })
      .filter((entry) => entry.isRoute);
  });

  it("finds the admin routes", () => {
    expect(routes.length).toBeGreaterThanOrEqual(13);
    expect(routes.every((r) => r.route.startsWith("admin/"))).toBe(true);
  });

  it("guards every admin route except login", () => {
    const unguarded = routes.filter((r) => !r.guarded).map((r) => r.route);
    expect(unguarded).toEqual(["admin/auth/login"]);
  });
});
