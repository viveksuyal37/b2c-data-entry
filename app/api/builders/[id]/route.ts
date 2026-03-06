import { requireAuth } from "@/lib/auth/middleware";
import { BuilderService } from "@/lib/services/builder.service";
import { updateBuilderSchema } from "@/zodSchemas/builder-api.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// GET builder by ID (Protected)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Builder ID is required" },
        { status: 400 }
      );
    }

    const builder = await BuilderService.getBuilderById(id);

    if (!builder) {
      return NextResponse.json(
        { error: "Builder not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(builder, { status: 200 });
  } catch (error) {
    console.error("Error fetching builder:", error);
    return NextResponse.json(
      { error: "Failed to fetch builder" },
      { status: 500 }
    );
  }
}

// PUT update builder by ID (Protected)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Builder ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Validate request body
    try {
      const validatedData = updateBuilderSchema.parse(body);
      
      // Update builder with audit info
      const builder = await BuilderService.updateBuilder(id, {
        ...validatedData,
        updatedBy: authenticatedUser.id,
      });

      if (!builder) {
        return NextResponse.json(
          { error: "Builder not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(builder, { status: 200 });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          { 
            error: "Validation failed", 
            details: validationError.issues.map((issue) => issue.message)
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error: any) {
    console.error("Error updating builder:", error);
    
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
      { error: "Failed to update builder" },
      { status: 500 }
    );
  }
}

// DELETE builder by ID (Protected)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireAuth(request);
    
    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Builder ID is required" },
        { status: 400 }
      );
    }

    const deleted = await BuilderService.deleteBuilder(id);

    if (!deleted) {
      return NextResponse.json(
        { error: "Builder not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Builder deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting builder:", error);
    return NextResponse.json(
      { error: "Failed to delete builder" },
      { status: 500 }
    );
  }
}
