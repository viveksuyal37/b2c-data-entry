import { AppDataSource } from "./data-source";

let isInitialized = false;

export async function getDataSource() {
  if (!isInitialized) {
    try {
      await AppDataSource.initialize();
      isInitialized = true;
      console.log("✅ Database connection established");
    } catch (error) {
      console.error("❌ Error during Data Source initialization:", error);
      throw error;
    }
  }
  return AppDataSource;
}

export { AppDataSource };

