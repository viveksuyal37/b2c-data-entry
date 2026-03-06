import { AppDataSource } from "@/lib/db/data-source";
import "reflect-metadata";
import { seedCountriesStatesCities } from "./seed-country-state-city";
import { seedUsersData } from "./seed-users";

async function runSeeds() {
  try {
    await AppDataSource.initialize();
    console.log("✅ Data Source initialized for seeding");

    // Seed users
    console.log("\n📦 Seeding users...");
    await seedUsersData();

    // Seed countries, states, and cities (with user confirmation)
    console.log("\n🌍 Seeding countries, states, and cities...");
    await seedCountriesStatesCities();

    // Add more seed files here as needed
    // await seedBrokers();
    // await seedBuilders();

    console.log("\n🎉 All seeds completed!");
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log("👋 Data Source connection closed");
  }
}

runSeeds();