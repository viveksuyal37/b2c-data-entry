import { CommercialProperty } from '@/entities/commercialProperty.entity';
import { requireAuth } from '@/lib/auth';
import { getDataSource } from '@/lib/db';
import { findOrCreateLocality } from '@/lib/services/locality.service';
import { updateCommercialPropertySchema } from '@/zodSchemas/property-api.schema';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

// GET - Fetch single commercial property by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { response } = await requireAuth(request);
    if (response) {
      return response;
    }
    const repository = (await getDataSource()).getRepository(CommercialProperty);

    const id = (await params).id

    const property = await repository.findOne({
      where: { id },
      relations: ['city', 'project', 'creator', 'updater', 'locality']
    });

    if (!property) {
      return NextResponse.json(
        { success: false, error: 'Commercial property not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: property
    });
  } catch (error) {
    console.error('Error fetching commercial property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch commercial property' },
      { status: 500 }
    );
  }
}

// PUT - Update commercial property
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    if (response) {
      return response;
    }

    const body = await request.json();

    // Validate request body with Zod schema
    try {
      const validatedData = updateCommercialPropertySchema.parse(body);

      const repository = (await getDataSource()).getRepository(CommercialProperty);
      const userId = authenticatedUser.id;
      const id = (await params).id
      const property = await repository.findOne({
        where: { id }
      });

      if (!property) {
        return NextResponse.json(
          { success: false, error: 'Commercial property not found' },
          { status: 404 }
        );
      }

      // Handle locality creation/retrieval if localityMetadata is provided
      let localityPlaceId: string | undefined;
      if (validatedData.localityMetadata && validatedData.cityId) {
        const locality = await findOrCreateLocality(validatedData.localityMetadata, validatedData.cityId);
        localityPlaceId = locality.placeId;
      }


      const { localityMetadata, ...propertyData } = validatedData;

      // Update the property
      await repository.update(id, {
        ...propertyData,
        ...(localityPlaceId && { localityPlaceId }),
        ...(!propertyData.projectId && { projectId: (() => 'NULL') }),
        updatedBy: userId
      });


      const updatedProperty = await repository.findOne({
        where: { id },
        relations: ['city', 'project', 'creator', 'updater']
      });

      return NextResponse.json({
        success: true,
        data: updatedProperty,
        message: 'Commercial property updated successfully'
      });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            details: validationError.issues.map((issue) => ({
              field: issue.path.join('.'),
              message: issue.message
            }))
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error) {
    console.error('Error updating commercial property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update commercial property' },
      { status: 500 }
    );
  }
}

// DELETE - Remove commercial property
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    if (response) {
      return response;
    }
    const repository = (await getDataSource()).getRepository(CommercialProperty);
    const id = (await params).id
    const property = await repository.findOne({
      where: { id }
    });

    if (!property) {
      return NextResponse.json(
        { success: false, error: 'Commercial property not found' },
        { status: 404 }
      );
    }

    await repository.remove(property);

    return NextResponse.json({
      success: true,
      message: 'Commercial property deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting commercial property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete commercial property' },
      { status: 500 }
    );
  }
}
