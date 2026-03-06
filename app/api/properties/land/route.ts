import { LandProperty } from '@/entities/landProperty.entity';
import { requireAuth } from '@/lib/auth';
import { getDataSource } from '@/lib/db';
import { findOrCreateLocality } from '@/lib/services/locality.service';
import { createLandPropertySchema } from '@/zodSchemas/property-api.schema';
import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

// GET - Fetch all land properties
export async function GET(request: NextRequest) {
  try {
    const { response } = await requireAuth(request);
    if (response) {
      return response;
    }
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const cityId = searchParams.get('cityId');
    const skip = (page - 1) * limit;

    const repository = (await getDataSource()).getRepository(LandProperty);

    // Build query with search functionality
    const queryBuilder = repository.createQueryBuilder('property')
      .leftJoinAndSelect('property.city', 'city')
      .leftJoinAndSelect('property.creator', 'creator')
      .leftJoinAndSelect('property.updater', 'updater')
      .leftJoinAndSelect('property.locality', 'locality')
      .orderBy('property.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    // Add search condition if search parameter is provided
    if (search.trim()) {
      queryBuilder.where(
        'LOWER(property.propertyTitle) LIKE LOWER(:search) OR LOWER(locality.name) LIKE LOWER(:search) OR LOWER(property.description) LIKE LOWER(:search)',
        { search: `%${search}%` }
      );
    }

    if (cityId) {
      queryBuilder.andWhere('city.id = :cityId', { cityId });
    }

    const [properties, total] = await queryBuilder.getManyAndCount();

    return NextResponse.json({
      success: true,
      data: properties,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching land properties:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch land properties' },
      { status: 500 }
    );
  }
}

// POST - Create new land property
export async function POST(request: NextRequest) {
  try {
    const { user: authenticatedUser, response } = await requireAuth(request);

    if (response) {
      return response;
    }

    const body = await request.json();

    // Validate request body with Zod schema
    try {
      const validatedData = createLandPropertySchema.parse(body);

      const repository = (await getDataSource()).getRepository(LandProperty);
      const userId = authenticatedUser.id;

      // Handle locality creation/retrieval if localityMetadata is provided
      let localityPlaceId: string | undefined;
      if (validatedData.localityMetadata) {
        const locality = await findOrCreateLocality(validatedData.localityMetadata, validatedData.cityId);
        localityPlaceId = locality.placeId;
      }

      const { localityMetadata, ...propertyData } = validatedData;

      const property = repository.create({
        ...propertyData,
        localityPlaceId,
        createdBy: userId,
        updatedBy: userId
      });

      const savedProperty = await repository.save(property);
      const savedId = Array.isArray(savedProperty) ? savedProperty[0].id : (savedProperty as LandProperty).id;

      // Fetch the complete property with relations
      const completeProperty = await repository.findOne({
        where: { id: savedId },
        relations: ['city', 'creator', 'updater']
      });

      return NextResponse.json({
        success: true,
        data: completeProperty,
        message: 'Land property created successfully'
      }, { status: 201 });
    } catch (validationError) {
      if (validationError instanceof ZodError) {
        return NextResponse.json(
          {
            success: false,
            error: 'Validation failed',
            details: validationError.issues.map((issue) => ({
              field: issue.path.join('.'),
              message: issue.message,
              path: issue.path.join('.')
            }))
          },
          { status: 400 }
        );
      }
      throw validationError;
    }
  } catch (error) {
    console.error('Error creating land property:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create land property' },
      { status: 500 }
    );
  }
}
