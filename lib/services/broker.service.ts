import { Broker } from '@/entities/broker.entity';
import { CityEntity } from '@/entities/city.entity';
import { StateEntity } from '@/entities/state.entity';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { CreateBrokerData, UpdateBrokerData } from '@/zodSchemas/broker-api.schema';
import { In } from 'typeorm';

export interface CreateBrokerOptions extends CreateBrokerData {
  createdBy: string;
}

export interface UpdateBrokerOptions extends Partial<UpdateBrokerData> {
  updatedBy: string;
}

export interface BrokerInfo {
  id: string;
  agencyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  mobile: string;
  firmType: string;
  state: {
    id: string;
    name: string;
  };
  city: {
    id: string;
    name: string;
  };
  status: string;
  createdBy: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export class BrokerService {
  private static async getRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(Broker);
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
   * Create a new broker
   */
  static async createBroker(options: CreateBrokerOptions): Promise<Broker> {
    const brokerRepository = await this.getRepository();
    const userRepository = await this.getUserRepository();
    const stateRepository = await this.getStateRepository();

    // Verify that the user exists
    const user = await userRepository.findOne({ where: { id: options.createdBy } });
    if (!user) {
      throw new Error('User not found');
    }

    // Check if broker with same email already exists
    const existingBroker = await this.brokerWithEmailExists(options.emailId);
    if (existingBroker) {
      throw new Error('Broker with this email already exists');
    }

    // Check if broker with same agency name already exists
    const existingAgency = await this.brokerWithAgencyNameExists(options.agencyName);
    if (existingAgency) {
      throw new Error('Agency with this name already exists');
    }

    const state = await stateRepository.findOne({ where: { cities: { id: options.cityId } } });

    if (!state) {
      throw new Error('State not found');
    }

    // Create the broker
    const { locations, ...brokerData } = options;
    const broker = brokerRepository.create({
      ...brokerData,
      stateId: state.id,
      createdBy: options.createdBy,
    });

    // Save the broker first to get the ID
    const savedBroker = await brokerRepository.save(broker);

    // If locations are provided, set up the many-to-many relationship
    if (locations && locations.length > 0) {
      const dataSource = await getDataSource();
      const cityRepository = dataSource.getRepository(CityEntity);


      const cityEntities = await cityRepository.findBy({
        id: In(locations)
      });

      // Set the locations relationship
      savedBroker.locations = cityEntities;

      // Save again to persist the relationship
      return await brokerRepository.save(savedBroker);
    }

    return savedBroker;
  }

  /**
   * Get broker by ID with relations
   */
  static async getBrokerById(id: string): Promise<Broker | null> {
    const brokerRepository = await this.getRepository();

    return await brokerRepository.findOne({
      where: { id },
      relations: ['state', 'city', 'createdByUser', 'updatedByUser', 'locations'],
    });
  }

  /**
   * Update broker
   */
  static async updateBroker(id: string, options: UpdateBrokerOptions): Promise<Broker> {
    const brokerRepository = await this.getRepository();
    const userRepository = await this.getUserRepository();

    // Verify that the user exists
    const user = await userRepository.findOne({ where: { id: options.updatedBy } });
    if (!user) {
      throw new Error('User not found');
    }

    // Check if broker exists
    const existingBroker = await brokerRepository.findOne({ where: { id } });
    if (!existingBroker) {
      throw new Error('Broker not found');
    }

    // If email is being updated, check for conflicts
    if (options.emailId && options.emailId.toLowerCase() !== existingBroker.emailId) {
      const emailConflict = await brokerRepository.findOne({
        where: { emailId: options.emailId.toLowerCase() }
      });
      if (emailConflict) {
        throw new Error('Broker with this email already exists');
      }
    }

    // If agency name is being updated, check for conflicts
    if (options.agencyName && options.agencyName !== existingBroker.agencyName) {
      const agencyConflict = await brokerRepository.findOne({
        where: { agencyName: options.agencyName }
      });
      if (agencyConflict) {
        throw new Error('Agency with this name already exists');
      }
    }

    const updateData: any = { ...options };

    if (options.emailId) {
      updateData.emailId = options.emailId.toLowerCase();
    }

    if (options.altEmail) {
      updateData.altEmail = options.altEmail.toLowerCase();
    }

    // Handle city change - need to update state as well
    if (options.cityId && options.cityId !== existingBroker.cityId) {
      const stateRepository = await this.getStateRepository();

      // Find the state that contains the new city
      const newState = await stateRepository.findOne({
        where: { cities: { id: options.cityId } }
      });

      if (!newState) {
        throw new Error('State not found for the selected city');
      }

      updateData.stateId = newState.id;
    }

    // Handle locations update if provided
    if (options.locations) {
      // We'll handle locations separately after the main update
      delete updateData.locations;
    }

    // Update the broker
    await brokerRepository.update(id,
      updateData,
    );

    // Handle locations update if provided
    if (options.locations) {
      const dataSource = await getDataSource();
      const cityRepository = dataSource.getRepository(CityEntity);

      // Load the updated broker
      const brokerWithLocations = await brokerRepository.findOne({
        where: { id },
        relations: ['locations']
      });

      if (brokerWithLocations) {
        // Load the new location entities
        const locationEntities = await cityRepository.findBy({
          id: In(options.locations)
        });

        // Update the locations relationship
        brokerWithLocations.locations = locationEntities;
        await brokerRepository.save(brokerWithLocations);
      }
    }

    // Return updated broker with relations
    const updatedBroker = await brokerRepository.findOne({
      where: { id },
      relations: ['state', 'city', 'createdByUser', 'updatedByUser', 'locations'],
    });

    if (!updatedBroker) {
      throw new Error('Failed to retrieve updated broker');
    }

    return updatedBroker;
  }

  /**
   * Delete broker (soft delete by updating status)
   */
  static async deleteBroker(id: string, deletedBy: string): Promise<void> {
    const brokerRepository = await this.getRepository();
    const userRepository = await this.getUserRepository();

    // Verify that the user exists
    const user = await userRepository.findOne({ where: { id: deletedBy } });
    if (!user) {
      throw new Error('User not found');
    }

    // Check if broker exists
    const existingBroker = await brokerRepository.findOne({ where: { id } });
    if (!existingBroker) {
      throw new Error('Broker not found');
    }

    // Instead of hard delete, we could update status to INACTIVE
    // For this implementation, we'll do a hard delete as requested
    await brokerRepository.delete(id);
  }

  /**
   * Get brokers with pagination and filtering
   */
  static async getBrokersWithFilters(
    page: number = 1,
    limit: number = 10,
    search?: string,
    stateId?: string,
    cityId?: string
  ): Promise<{
    brokers: Broker[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const brokerRepository = await this.getRepository();

    const queryBuilder = brokerRepository
      .createQueryBuilder('broker')
      .leftJoinAndSelect('broker.state', 'state')
      .leftJoinAndSelect('broker.city', 'city')
      .leftJoinAndSelect('broker.createdByUser', 'createdByUser')
      .leftJoinAndSelect('broker.updatedByUser', 'updatedByUser');

    // Apply search filter
    if (search) {
      queryBuilder.andWhere(
        '(LOWER(broker.agencyName) LIKE LOWER(:search) OR LOWER(broker.contactPerson) LIKE LOWER(:search) OR LOWER(broker.emailId) LIKE LOWER(:search))',
        { search: `%${search}%` }
      );
    }

    // Apply state filter
    if (stateId) {
      queryBuilder.andWhere('broker.stateId = :stateId', { stateId });
    }

    // Apply city filter
    if (cityId) {
      queryBuilder.andWhere('broker.cityId = :cityId', { cityId });
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Order by creation date (newest first)
    queryBuilder.orderBy('broker.createdAt', 'DESC');

    const brokers = await queryBuilder.getMany();



    return {
      brokers,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Check if broker with email exists
   */
  static async brokerWithEmailExists(email: string): Promise<boolean> {
    const brokerRepository = await this.getRepository();
    const existingBroker = await brokerRepository.findOne({ where: { emailId: email.toLowerCase() } });
    return existingBroker ? true : false;
  }

  /**
   * Check if broker with agency name exists
   */
  static async brokerWithAgencyNameExists(agencyName: string): Promise<boolean> {
    const brokerRepository = await this.getRepository();
    const existingBroker = await brokerRepository.findOne({ where: { agencyName } });
    return existingBroker ? true : false;
  }
}
