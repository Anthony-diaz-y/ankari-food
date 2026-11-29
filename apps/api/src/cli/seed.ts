import { loadDatabaseConfig, loadEnvFiles } from "../common/config/app-config";
import { createDataSource } from "../common/database/data-source";
import { seedCatalog } from "../modules/catalog/seed/seed-catalog";

async function main(): Promise<void> {
  loadEnvFiles();
  const dataSource = createDataSource(loadDatabaseConfig());
  await dataSource.initialize();
  try {
    const result = await seedCatalog(dataSource);
    console.log(
      `seeded ${result.categories} categories, ${result.occasions} occasions, ${result.products} products`,
    );
  } finally {
    await dataSource.destroy();
  }
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
