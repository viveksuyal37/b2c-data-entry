import { requireAuth } from "@/lib/auth";
import { LocationRepository } from "@/lib/db/repositories/locationRepository";

import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/locations
 * 
 */
export async function GET(request: NextRequest) {
  try {

    const { user: authenticatedUser, response:r } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (r) {
      return r;
    }

    const data = await LocationRepository.getIndiaStatesWithCities();

    const response = {
      success: true,
      data,
      message: `Data retrieved successfully`,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching location data:", error);
    
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error while fetching location data",
        error: process.env.NODE_ENV === "development" ? String(error) : undefined,
      },
      { status: 500 }
    );
  }
}
