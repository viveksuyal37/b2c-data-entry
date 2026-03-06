import { requireAuth } from "@/lib/auth/middleware";
import { BuilderService } from "@/lib/services/builder.service";
import { createBuilderSchema } from "@/zodSchemas/builder-api.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// GET all builders with pagination and search (Protected)
export async function GET(request: NextRequest) {
  try {
    const { user, response } = await requireAuth(request);

    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search');
    const stateId = searchParams.get('stateId');
    const cityId = searchParams.get('cityId');

    // Use the new filtering method that supports state and city UUIDs
    const result = await BuilderService.getBuildersWithFilters(
      page,
      limit,
      search || undefined,
      stateId || undefined,
      cityId || undefined
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching builders:", error);
    return NextResponse.json(
      { error: "Failed to fetch builders" },
      { status: 500 }
    );
  }
}

// POST create a new builder (Protected)
export async function POST(request: NextRequest) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);

    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const body = await request.json();

    // Validate request body
    try {
      const validatedData = createBuilderSchema.parse(body);

      // Create builder with audit info
      const builder = await BuilderService.createBuilder({
        ...validatedData,
        createdBy: authenticatedUser.id,
      });

      return NextResponse.json(builder, { status: 201 });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          {
            error: "Validation failed",
            details: validationError.issues.map((issue) => issue.message),
            path: validationError.issues.map((issue) => issue.path)
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error: any) {
    console.error("Error creating builder:", error);

    // Handle specific business logic errors
    if (error.message.includes('already exists')) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 }
      );
    }

    if (error.message === 'User not found') {
      return NextResponse.json(
        { error: "Invalid user" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create builder" },
      { status: 500 }
    );
  }
}
