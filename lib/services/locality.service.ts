import { LocalityEntity } from '@/entities/locality.entity';
import { getDataSource } from '@/lib/db';

export interface LocalityMetadata {
    lat: number;
    long: number;
    name: string;
    placeId: string;
    placeType?: string[];
    formattedAddress: string;
}

/**
 * Find or create a locality based on the provided metadata
 * @param localityMetadata - The locality metadata from Google Places API
 * @param cityId - The city ID this locality belongs to
 * @returns The existing or newly created locality entity
 */
export async function findOrCreateLocality(
    localityMetadata: LocalityMetadata,
    cityId: string
): Promise<LocalityEntity> {
    const dataSource = await getDataSource();
    const localityRepository = dataSource.getRepository(LocalityEntity);

    // Check if locality with this placeId already exists
    let locality = await localityRepository.findOne({
        where: { placeId: localityMetadata.placeId },
    });

    // If not found, create a new locality
    if (!locality) {
        locality = localityRepository.create({
            lat: localityMetadata.lat,
            long: localityMetadata.long,
            name: localityMetadata.name,
            placeId: localityMetadata.placeId,
            placeType: localityMetadata.placeType || [],
            formattedAddress: localityMetadata.formattedAddress,
            cityId: cityId,
        });

        locality = await localityRepository.save(locality);
        console.log(`Created new locality: ${locality.name} (${locality.placeId})`);
    }

    return locality;
}

