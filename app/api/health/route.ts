import { NextResponse } from "next/server";
import { getDataSource } from "@/lib/db";

export async function GET() {
  try {
    const dataSource = await getDataSource();
    
    // Test database connection
    const isConnected = dataSource.isInitialized;
    
    if (!isConnected) {
      return NextResponse.json(
        { status: "unhealthy", database: "disconnected" },
        { status: 503 }
      );
    }

    // Optional: Run a simple query to verify database is responsive
    await dataSource.query("SELECT 1");

    return NextResponse.json(
      {
        status: "healthy",
        database: "connected",
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "unhealthy",
        database: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 503 }
    );
  }
}

