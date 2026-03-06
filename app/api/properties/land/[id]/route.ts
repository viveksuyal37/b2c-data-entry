import { LandProperty } from '@/entities/landProperty.entity';
import { requireAuth } from '@/lib/auth';
import { getDataSource } from '@/lib/db';
import { findOrCreateLocality } from '@/lib/services/locality.service';
import { updateLandPropertySchema } from '@/zodSchemas/property-api.schema';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

// GET - Fetch single land property by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { response } = await requireAuth(request);
    if (response) {
      return response;
    }
    const repository = (await getDataSource()).getRepository(LandProperty);
    const id = (await params).id
    const property = await repository.findOne({
      where: { id },
      relations: ['city', 'creator', 'updater', 'locality']
    });

    if (!property) {
      return NextResponse.json(
        { success: false, error: 'Land property not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: property
    });
  } catch (error) {
    console.error('Error fetching land property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch land property' },
      { status: 500 }
    );
  }
}

// PUT - Update land property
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
    const id = (await params).id
    // Validate request body with Zod schema
    try {
      const validatedData = updateLandPropertySchema.parse(body);

      const repository = (await getDataSource()).getRepository(LandProperty);
      const userId = authenticatedUser.id;

      const property = await repository.findOne({
        where: { id }
      });

      if (!property) {
        return NextResponse.json(
          { success: false, error: 'Land property not found' },
          { status: 404 }
        );
      }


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
        updatedBy: userId
      });

      // Fetch the updated property with relations
      const updatedProperty = await repository.findOne({
        where: { id },
        relations: ['city', 'creator', 'updater']
      });

      return NextResponse.json({
        success: true,
        data: updatedProperty,
        message: 'Land property updated successfully'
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
    console.error('Error updating land property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update land property' },
      { status: 500 }
    );
  }
}

// DELETE - Remove land property
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);
    if (response) {
      return response;
    }
    const repository = (await getDataSource()).getRepository(LandProperty);
    const id = (await params).id
    const property = await repository.findOne({
      where: { id }
    });

    if (!property) {
      return NextResponse.json(
        { success: false, error: 'Land property not found' },
        { status: 404 }
      );
    }

    await repository.remove(property);

    return NextResponse.json({
      success: true,
      message: 'Land property deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting land property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete land property' },
      { status: 500 }
    );
  }
}
