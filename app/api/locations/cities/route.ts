import { requireAuth } from "@/lib/auth";
import { LocationRepository } from "@/lib/db/repositories/locationRepository";

import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/cities
 * Query parameters:
 * - name: string (required) - Search cities by name
 * - county: uuid (optional) - search cities only from a specific country(default: all countries)
 * - limit: number (optional) - Limit number of results (default: 5, max: 50)
 */
export async function GET(request: NextRequest) {
  try {
    const { user: authenticatedUser, response: r } = await requireAuth(request);

    // If authentication failed, return the error response
    if (r) {
      return r;
    }

    const { searchParams } = new URL(request.url);
    const cityName = searchParams.get('name');
    const limitParam = searchParams.get('limit');
    const country = searchParams.get('country');
    const iso2 = searchParams.get('iso2');

    // Parse and validate limit parameter
    let limit = 5; // default
    if (limitParam) {
      const parsedLimit = parseInt(limitParam, 10);
      if (!isNaN(parsedLimit) && parsedLimit > 0 && parsedLimit <= 50) {
        limit = parsedLimit;
      }
    }

    if (!cityName) {
      return NextResponse.json(
        {
          success: false,
          message: "City name parameter is required",
        },
        { status: 400 }
      );
    }

    if (cityName.trim().length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "City name must be at least 2 characters long",
        },
        { status: 400 }
      );
    }

    const data = await LocationRepository.getCitiesByName(cityName.trim(), country, iso2, limit);

    const response = {
      success: true,
      data,
      message: `Cities matching "${cityName}" retrieved successfully`,
      count: data.length
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Error fetching cities:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error while fetching cities",
        error: process.env.NODE_ENV === "development" ? String(error) : undefined,
      },
      { status: 500 }
    );
  }
}
