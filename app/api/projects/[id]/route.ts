import { requireAuth } from "@/lib/auth/middleware";
import { findOrCreateLocality } from "@/lib/services/locality.service";
import { ProjectService } from "@/lib/services/project.service";
import { updateProjectSchemaForApi } from "@/zodSchemas";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// GET project by ID (Protected)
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
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const project = await ProjectService.getProjectById(id);

    if (!project) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json(
      { error: "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// PUT update project by ID (Protected)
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
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Validate request body (partial update allowed)
    try {
      const validatedData = updateProjectSchemaForApi.parse(body);


      // Handle locality creation/retrieval if localityMetadata is provided
      let localityPlaceId: string | undefined;
      if (validatedData.locationBuilder.localityMetadata && validatedData.locationBuilder.cityId) {
        const locality = await findOrCreateLocality(validatedData.locationBuilder.localityMetadata, validatedData.locationBuilder.cityId);
        localityPlaceId = locality.placeId;
      }


      // Update project with audit info
      const project = await ProjectService.updateProject(id, {
        ...validatedData,
        updatedBy: authenticatedUser.id,
      });

      if (!project) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }

      return NextResponse.json(project, { status: 200 });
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
    console.error("Error updating project:", error);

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
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

// DELETE project by ID (Protected)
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
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const success = await ProjectService.deleteProject(id);

    if (!success) {
      return NextResponse.json(
        { error: "Project not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Project deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}