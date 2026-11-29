import "reflect-metadata";
import { Logger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { APP_CONFIG, type AppConfig } from "./common/config/app-config";
import { configureApp } from "./common/http/configure-app";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const config = app.get<AppConfig>(APP_CONFIG);

  configureApp(app, config);
  app.enableShutdownHooks();

  await app.listen(config.port);
  Logger.log(`Ankari API listening on port ${config.port}`, "Bootstrap");
}

void bootstrap().catch((error: unknown) => {
  Logger.error(
    "Failed to start the Ankari API",
    error instanceof Error ? error.stack : error,
  );
  process.exitCode = 1;
});
