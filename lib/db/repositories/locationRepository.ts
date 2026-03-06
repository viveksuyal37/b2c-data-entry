import { CityEntity, CountryEntity } from "@/entities";
import { Status } from "@/enums";
import { ILike } from "typeorm";
import { getDataSource } from "../index";

export class LocationRepository {
  /**
   * Get all states for India with their cities
   */
  static async getIndiaStatesWithCities() {
    const dataSource = await getDataSource();
    const countryRepository = dataSource.getRepository(CountryEntity);

    // Find India by ISO code
    const india = await countryRepository.findOne({
      where: {
        iso2: "IN",
        status: Status.ACTIVE
      },
      relations: {
        states: {
          cities: true
        }
      },
      select: {
        id: true,
        name: true,
        states: {
          id: true,
          name: true,
          stateCode: true,
          cities: {
            id: true,
            name: true
          }
        }
      }
    });

    return india?.states || [];
  }

  /**
   * Get cities by name (case-insensitive partial match)
   */
  static async getCitiesByName(cityName: string, country: string | null = '', iso2: string | null = '', limit: number = 5) {
    const dataSource = await getDataSource();
    const cityRepository = dataSource.getRepository(CityEntity);

    const cities = await cityRepository.find({
      where: {
        name: ILike(`%${cityName}%`),
        status: Status.ACTIVE,
        ...(country && !iso2 ? { countryId: country } : {}),
        ...(iso2 ? { state: { country: { iso2: iso2 } } } : {}),
      },
      relations: {
        state: {
          country: true
        }
      },
      select: {
        id: true,
        name: true,
        location: true,
        state: {
          id: true,
          name: true,
          stateCode: true,
          country: {
            id: true,
            name: true,
            iso2: true
          }
        }
      },
      take: limit,
      order: {
        name: 'ASC'
      }
    });

    return cities;
  }

}
