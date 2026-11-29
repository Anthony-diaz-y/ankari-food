import { Module, type INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { ThrottlerModule } from "@nestjs/throttler";
import { AdminAuthGuard } from "../src/common/auth/admin-auth.guard";
import { PASSWORD_VERIFIER, verifyPassword } from "../src/common/auth/password";
import { APP_CONFIG, loadConfig } from "../src/common/config/app-config";
import { configureApp } from "../src/common/http/configure-app";
import { AdminAuthController } from "../src/modules/admin/controllers/admin-auth.controller";
import { AdminCategoriesController } from "../src/modules/admin/controllers/admin-categories.controller";
import { AdminOrdersController } from "../src/modules/admin/controllers/admin-orders.controller";
import { AdminProductsController } from "../src/modules/admin/controllers/admin-products.controller";
import { AdminUploadsController } from "../src/modules/admin/controllers/admin-uploads.controller";
import { AdminAuthService } from "../src/modules/admin/services/admin-auth.service";
import { AdminCatalogService } from "../src/modules/admin/services/admin-catalog.service";
import { AdminOrdersService } from "../src/modules/admin/services/admin-orders.service";
import { UploadsService } from "../src/modules/admin/services/uploads.service";

export const CLOUDINARY_ENV = {
  ANKARI_CLOUDINARY_CLOUD_NAME: "demo-cloud",
  ANKARI_CLOUDINARY_API_KEY: "123456789012345",
  ANKARI_CLOUDINARY_API_SECRET: "top-secret-api-secret",
};

export const controllers = [
  AdminAuthController,
  AdminProductsController,
  AdminCategoriesController,
  AdminOrdersController,
  AdminUploadsController,
];

/** Names of the stubbed service methods that were invoked (must stay empty for refused requests). */
export type CallLog = string[];

function recordingStub(name: string, log: CallLog): object {
  return new Proxy(
    {},
    {
      get: (_target, method) => {
        // Not a thenable and not a symbol probe: Nest awaits and inspects providers.
        if (
          typeof method === "symbol" ||
          method === "then" ||
          /^(on|before)[A-Z]/.test(method)
        ) {
          return undefined;
        }
        return () => {
          log.push(`${method}`.replace(/^/, `${name}.`));
          return Promise.resolve([]);
        };
      },
    },
  );
}

/**
 * Admin HTTP layer without a database: the real controllers, guard, login service and
 * uploads service, with the catalog and orders services replaced by recording stubs.
 */
export async function createAdminHttpApp(
  options: {
    loginLimit?: number;
    cloudinary?: boolean;
    verifier?: typeof verifyPassword;
  } = {},
): Promise<{ app: INestApplication; calls: CallLog }> {
  const calls: CallLog = [];
  const config = loadConfig({
    ...process.env,
    ...(options.cloudinary ? CLOUDINARY_ENV : {}),
  });

  @Module({
    imports: [
      ThrottlerModule.forRoot([
        { ttl: 60_000, limit: options.loginLimit ?? 1000 },
      ]),
    ],
    controllers,
    providers: [
      { provide: APP_CONFIG, useValue: config },
      AdminAuthGuard,
      AdminAuthService,
      UploadsService,
      {
        provide: PASSWORD_VERIFIER,
        useValue: options.verifier ?? verifyPassword,
      },
      {
        provide: AdminCatalogService,
        useValue: recordingStub("catalog", calls),
      },
      { provide: AdminOrdersService, useValue: recordingStub("orders", calls) },
    ],
  })
  class AdminHttpTestModule {}

  const moduleRef = await Test.createTestingModule({
    imports: [AdminHttpTestModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app, config);
  await app.init();
  return { app, calls };
}
