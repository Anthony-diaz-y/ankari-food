import type { INestApplication } from "@nestjs/common";
import helmet from "helmet";
import type { AppConfig } from "../config/app-config";
import { HttpExceptionFilter } from "../filters/http-exception.filter";

/** HTTP setup shared by main.ts and the e2e tests. */
export function configureApp(app: INestApplication, config: AppConfig): void {
  app.setGlobalPrefix("api");
  app.useGlobalFilters(new HttpExceptionFilter());
  app.use(helmet());
  app.enableCors({
    origin: config.corsOrigins,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  });
  // Behind Render's proxy, trust one hop so the throttler sees the client IP.
  const express = app.getHttpAdapter().getInstance();
  express.set("trust proxy", 1);
  express.disable("x-powered-by");
}
