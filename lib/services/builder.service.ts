import { StateEntity } from '@/entities';
import { Builder } from '@/entities/builder.entity';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { CreateBuilderData, UpdateBuilderData } from '@/zodSchemas/builder-api.schema';

export interface CreateBuilderOptions extends CreateBuilderData {
  createdBy: string;
}

export interface UpdateBuilderOptions extends Partial<UpdateBuilderData> {
  updatedBy: string;
}

export interface BuilderInfo {
  id: string;
  builderName: string;
  brandName: string;
  companyType: string;
  contactPersonEmail: string;
  contactPersonPhone: string;
  mobile: string;
  state: {
    id: string;
    name: string;
  };
  city: {
    id: string;
    name: string;
  };
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class BuilderService {
  private static async getRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(Builder);
  }

  private static async getUserRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(User);
  }

  private static async getStateRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(StateEntity);
  }

  /**
   * Create a new builder
   */
  static async createBuilder(options: CreateBuilderOptions): Promise<Builder> {
    const { createdBy, ...builderData } = options;

    const builderRepository = await this.getRepository();
    // Verify the user exists
    const userRepository = await this.getUserRepository();

    const stateRepository = await this.getStateRepository();

    const user = await userRepository.findOne({ where: { id: createdBy } });


    if (!user) {
      throw new Error('User not found');
    }

    // Check if builder with same email already exists
    const existingBuilder = await this.builderWithEmailExists(builderData.contactPersonEmail);

    if (existingBuilder) {
      throw new Error('Builder with this email already exists');
    }

    if (builderData.pan) {
      const existingPan = await this.builderWithPanExists(builderData.pan);

      if (existingPan) {
        throw new Error('Builder with this PAN already exists');
      }
    }

    if (builderData.gst) {
      const existingGst = await this.builderWithGstExists(builderData.gst);

      if (existingGst) {
        throw new Error('Builder with this GST already exists');
      }
    }

    if (builderData.cin) {
      const existingCin = await this.builderWithCinExists(builderData.cin);

      if (existingCin) {
        throw new Error('Builder with this CIN already exists');
      }
    }

    // Create new builder
    const { city, ...restBuilderData } = builderData;

    const state = await stateRepository.findOne({ where: { cities: { id: city } } });


    if (!state) {
      throw new Error('State not found');
    }

    const builder = builderRepository.create({
      ...restBuilderData,
      stateId: state.id,
      cityId: city,
      contactPersonEmail: builderData.contactPersonEmail.toLowerCase(),
      pan: builderData?.pan?.toUpperCase(),
      gst: builderData?.gst?.toUpperCase(),
      cin: builderData?.cin?.toUpperCase(),
      createdBy,
      updatedBy: createdBy,
    });

    return await builderRepository.save(builder);
  }

  /**
   * Update an existing builder
   */
  static async updateBuilder(id: string, options: UpdateBuilderOptions): Promise<Builder | null> {
    const { updatedBy, ...updateData } = options;

    // Verify the user exists
    const userRepository = await this.getUserRepository();
    const user = await userRepository.findOne({ where: { id: updatedBy } });

    if (!user) {
      throw new Error('User not found');
    }

    const builderRepository = await this.getRepository();
    const builder = await builderRepository.findOne({ where: { id } });

    if (!builder) {
      return null;
    }

    // Check for unique constraints if updating relevant fields
    if (updateData.contactPersonEmail) {
      const existingBuilder = await builderRepository.findOne({
        where: { contactPersonEmail: updateData.contactPersonEmail.toLowerCase() }
      });

      if (existingBuilder && existingBuilder.id !== id) {
        throw new Error('Builder with this email already exists');
      }
      updateData.contactPersonEmail = updateData.contactPersonEmail.toLowerCase();
    }

    if (updateData.pan) {
      const existingPan = await builderRepository.findOne({
        where: { pan: updateData.pan.toUpperCase() }
      });

      if (existingPan && existingPan.id !== id) {
        throw new Error('Builder with this PAN already exists');
      }
      updateData.pan = updateData.pan.toUpperCase();
    }

    if (updateData.gst) {
      const existingGst = await builderRepository.findOne({
        where: { gst: updateData.gst.toUpperCase() }
      });

      if (existingGst && existingGst.id !== id) {
        throw new Error('Builder with this GST already exists');
      }
      updateData.gst = updateData.gst.toUpperCase();
    }

    if (updateData.cin) {
      const existingCin = await builderRepository.findOne({
        where: { cin: updateData.cin.toUpperCase() }
      });

      if (existingCin && existingCin.id !== id) {
        throw new Error('Builder with this CIN already exists');
      }
      updateData.cin = updateData.cin.toUpperCase();
    }

    // Handle state and city UUID mapping if they exist in updateData
    const { city, ...restUpdateData } = updateData as UpdateBuilderData;


    let state: StateEntity | null = null;

    if (city) {
      const stateRepository = await this.getStateRepository();

      state = await stateRepository.findOne({ where: { cities: { id: city } } });
    }

    if (!state) {
      throw new Error('State not found');
    }


    const finalUpdateData = {
      ...restUpdateData,
      ...((city && state) && { cityId: city, stateId: state?.id }),
      updatedBy,
    };

    // Update builder
    Object.assign(builder, finalUpdateData);
    return await builderRepository.save(builder);
  }

  /**
   * Get builder by ID
   */
  static async getBuilderById(id: string): Promise<Builder | null> {
    const builderRepository = await this.getRepository();
    return await builderRepository.findOne({
      where: { id },
      relations: ['createdByUser', 'updatedByUser', 'state', 'city']
    });
  }

  /**
   * Get all builders with pagination
   */
  static async getAllBuilders(page: number = 1, limit: number = 10): Promise<{
    builders: Builder[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const builderRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    const [builders, total] = await builderRepository.findAndCount({
      relations: ['createdByUser', 'updatedByUser', 'state', 'city'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      builders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Search builders by name, brand, or email
   */
  static async searchBuilders(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    builders: Builder[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const builderRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    const queryBuilder = builderRepository
      .createQueryBuilder('builder')
      .leftJoinAndSelect('builder.createdByUser', 'createdByUser')
      .leftJoinAndSelect('builder.updatedByUser', 'updatedByUser')
      .leftJoinAndSelect('builder.state', 'state')
      .leftJoinAndSelect('builder.city', 'city')
      .where('LOWER(builder.builderName) LIKE LOWER(:query)', { query: `%${query}%` })
      .orWhere('LOWER(builder.brandName) LIKE LOWER(:query)', { query: `%${query}%` })
      .orWhere('LOWER(builder.email) LIKE LOWER(:query)', { query: `%${query}%` })
      .orderBy('builder.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [builders, total] = await queryBuilder.getManyAndCount();

    return {
      builders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get builders with optional filters including state and city UUIDs
   */
  static async getBuildersWithFilters(
    page: number = 1,
    limit: number = 10,
    search?: string,
    stateId?: string,
    cityId?: string
  ): Promise<{
    builders: Builder[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const builderRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    let queryBuilder = builderRepository
      .createQueryBuilder('builder')
      .leftJoinAndSelect('builder.createdByUser', 'createdByUser')
      .leftJoinAndSelect('builder.updatedByUser', 'updatedByUser')
      .leftJoinAndSelect('builder.state', 'state')
      .leftJoinAndSelect('builder.city', 'city');

    // Add state filter if provided
    if (stateId) {
      queryBuilder = queryBuilder.andWhere('builder.stateId = :stateId', { stateId });
    }

    // Add city filter if provided
    if (cityId) {
      queryBuilder = queryBuilder.andWhere('builder.cityId = :cityId', { cityId });
    }

    // Add search filter if provided
    if (search) {
      queryBuilder = queryBuilder
        .andWhere('(LOWER(builder.builderName) LIKE LOWER(:search) OR LOWER(builder.brandName) LIKE LOWER(:search) OR LOWER(builder.contactPersonEmail) LIKE LOWER(:search))',
          { search: `%${search}%` });
    }

    queryBuilder = queryBuilder
      .orderBy('builder.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [builders, total] = await queryBuilder.getManyAndCount();

    return {
      builders,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Delete a builder
   */
  static async deleteBuilder(id: string): Promise<boolean> {
    const builderRepository = await this.getRepository();
    const result = await builderRepository.delete(id);
    return (result.affected || 0) > 0;
  }

  /**
   * Get builders by state UUID
   */
  static async getBuildersByState(stateId: string): Promise<Builder[]> {
    const builderRepository = await this.getRepository();
    return await builderRepository.find({
      where: { stateId },
      relations: ['createdByUser', 'updatedByUser', 'state', 'city'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get builders by city UUID
   */
  static async getBuildersByCity(cityId: string, stateId?: string): Promise<Builder[]> {
    const builderRepository = await this.getRepository();
    const where: any = { cityId };
    if (stateId) {
      where.stateId = stateId;
    }

    return await builderRepository.find({
      where,
      relations: ['createdByUser', 'updatedByUser', 'state', 'city'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Get builder summary info
   */
  static async getBuilderSummary(id: string): Promise<BuilderInfo | null> {
    const builder = await this.getBuilderById(id);

    if (!builder) {
      return null;
    }

    return {
      id: builder.id,
      builderName: builder.builderName,
      brandName: builder.brandName,
      companyType: builder.companyType,
      contactPersonEmail: builder.contactPersonEmail,
      contactPersonPhone: builder.contactPersonPhone,
      mobile: builder.mobile,
      state: {
        id: builder.state.id,
        name: builder.state.name,
      },
      city: {
        id: builder.city.id,
        name: builder.city.name,
      },
      createdBy: builder.createdBy,
      updatedBy: builder.updatedBy,
      createdAt: builder.createdAt,
      updatedAt: builder.updatedAt,
    };
  }

  /**
   * Check if builder with email exists
   */

  static async builderWithEmailExists(email: string): Promise<boolean> {
    const builderRepository = await this.getRepository();
    const existingBuilder = await builderRepository.findOne({ where: { contactPersonEmail: email.toLowerCase() } });
    return existingBuilder ? true : false;
  }


  /**
   * Check if builder with PAN exists
   */
  static async builderWithPanExists(pan?: string): Promise<boolean> {
    const builderRepository = await this.getRepository();
    const existingBuilder = await builderRepository.findOne({ where: { pan: pan?.toUpperCase() } });
    return existingBuilder ? true : false;
  }

  /**
   * Check if builder with GST exists
   */
  static async builderWithGstExists(gst?: string): Promise<boolean> {
    const builderRepository = await this.getRepository();
    const existingBuilder = await builderRepository.findOne({ where: { gst: gst?.toUpperCase() } });
    return existingBuilder ? true : false;
  }

  /**
   * Check if builder with CIN exists
   */
  static async builderWithCinExists(cin?: string): Promise<boolean> {
    const builderRepository = await this.getRepository();
    const existingBuilder = await builderRepository.findOne({ where: { cin: cin?.toUpperCase() } });
    return existingBuilder ? true : false;
  }

}
