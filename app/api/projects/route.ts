import { requireAuth } from "@/lib/auth/middleware";
import { findOrCreateLocality } from "@/lib/services/locality.service";
import { ProjectService } from "@/lib/services/project.service";
import { createProjectSchemaForApi } from "@/zodSchemas/project-api.schema";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

// GET all projects with pagination and search (Protected)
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
    const builderId = searchParams.get('builderId');
    const projectType = searchParams.get('projectType');
    const projectStatus = searchParams.get('projectStatus');

    // Use the filtering method that supports various filters
    const result = await ProjectService.getProjectsWithFilters(
      page,
      limit,
      search || undefined,
      stateId || undefined,
      cityId || undefined,
      builderId || undefined,
      projectType || undefined,
      projectStatus || undefined
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST create a new project (Protected)
export async function POST(request: NextRequest) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);

    // If authentication failed, return the error response
    if (response) {
      return response;
    }

    const body = await request.json();

    console.log("body", body)

    // Validate request body
    try {
      const validatedData = createProjectSchemaForApi.parse(body);

      // Handle locality creation/retrieval if localityMetadata is provided
      let localityPlaceId: string | undefined;
      if (validatedData.locationBuilder.localityMetadata) {
        const locality = await findOrCreateLocality(validatedData.locationBuilder.localityMetadata, validatedData.locationBuilder.cityId);
        localityPlaceId = locality.placeId;
      }

      // Create project with audit info
      const project = await ProjectService.createProject({
        ...validatedData,
        localityPlaceId,
        createdBy: authenticatedUser.id,
      });

      return NextResponse.json(project, { status: 201 });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          {
            error: "Validation failed",
            details: validationError.issues.map((issue) => issue.message),
            path: validationError.issues.map((issue) => issue.path),
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error: any) {
    console.error("Error creating project:", error);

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
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
