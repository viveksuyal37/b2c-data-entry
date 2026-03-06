import { Project } from '@/entities/project.entity';
import { StateEntity } from '@/entities/state.entity';
import { User } from '@/entities/user.entity';
import { getDataSource } from '@/lib/db';
import { ProjectFormDataForApi } from '@/zodSchemas';

export interface CreateProjectOptions extends ProjectFormDataForApi {
  createdBy: string;
}

export interface UpdateProjectOptions extends Partial<ProjectFormDataForApi> {
  updatedBy: string;
}

export interface ProjectInfo {
  id: string;
  projectName: string;
  tagline?: string;
  projectType: string;
  projectStatus: string;
  builder: {
    id: string;
    builderName: string;
    brandName: string;
  };
  city: {
    id: string;
    name: string;
  };
  state: {
    id: string;
    name: string;
  };

  totalUnits: number;
  createdBy: string;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class ProjectService {
  private static async getRepository() {
    const dataSource = await getDataSource();
    return dataSource.getRepository(Project);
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
   * Create a new project
   */
  static async createProject(options: CreateProjectOptions): Promise<Project> {
    const { createdBy, ...projectData } = options;

    // Verify the user exists
    const userRepository = await this.getUserRepository();
    const user = await userRepository.findOne({ where: { id: createdBy } });

    if (!user) {
      throw new Error('User not found');
    }

    // Check if project with same name and builder already exists
    const projectRepository = await this.getRepository();
    const existingProject = await projectRepository.findOne({
      where: {
        projectName: projectData.basicDetails.projectName,
        builderId: projectData.locationBuilder.builder
      }
    });

    if (existingProject) {
      throw new Error('Project with this name already exists for the selected builder');
    }

    // Check if RERA number already exists
    const existingRera = await projectRepository.findOne({
      where: { reraNumber: projectData.basicDetails.reraNumber }
    });

    if (existingRera) {
      throw new Error('Project with this RERA number already exists');
    }

    const stateRepository = await this.getStateRepository();
    const state = await stateRepository.findOne({ where: { cities: { id: projectData.locationBuilder.cityId } } });



    if (!state) {
      throw new Error('State not found');
    }

    console.log("projectData.locationBuilder.localityMetadata", projectData.locationBuilder)

    // Create new project
    const project = projectRepository.create({
      // Basic Details
      projectName: projectData.basicDetails.projectName,
      tagline: projectData.basicDetails.tagline,
      description: projectData.basicDetails.description,
      projectType: projectData.basicDetails.projectType,
      projectStatus: projectData.basicDetails.projectStatus,
      launchDate: projectData.basicDetails.launchDate,
      possessionDate: projectData.basicDetails.possessionDate,
      reraNumber: projectData.basicDetails.reraNumber,

      // Location & Builder
      builderId: projectData.locationBuilder.builder,
      projectAddress: projectData.locationBuilder.projectAddress,
      lat: projectData.locationBuilder.lat,
      long: projectData.locationBuilder.long,
      localityPlaceId: projectData.locationBuilder.localityMetadata?.placeId,
      landmark: projectData.locationBuilder.landmark,
      cityId: projectData.locationBuilder.cityId,
      stateId: state?.id,
      pincode: projectData.locationBuilder.pincode,


      // Project Specifications
      totalArea: projectData.projectSpecs.totalArea,
      totalUnits: projectData.projectSpecs.totalUnits,
      totalTowers: projectData.projectSpecs.totalTowers,
      floorsPerTower: projectData.projectSpecs.floorsPerTower,
      unitConfigs: projectData.projectSpecs.unitConfigs,
      openSpace: projectData.projectSpecs.openSpace,
      parkingSpaces: projectData.projectSpecs.parkingSpaces,

      // Amenities
      amenities: projectData.amenities.amenities,
      additionalAmenities: projectData.amenities.additionalAmenities,
      airportDistance: projectData.amenities.airportDistance,
      railwayDistance: projectData.amenities.railwayDistance,
      schoolsNearby: projectData.amenities.schoolsNearby,
      hospitalsNearby: projectData.amenities.hospitalsNearby,

      // Pricing & Media
      paymentPlan: projectData.pricingMedia.paymentPlan,
      coverImage: projectData.pricingMedia.coverImage,
      galleryImages: projectData.pricingMedia.galleryImages,
      videoUrl: projectData.pricingMedia.videoUrl,
      virtualTour: projectData.pricingMedia.virtualTour,
      projectBrochure: projectData.pricingMedia.projectBrochure,

      // Legal & Approvals
      reraDoc: projectData.legalApprovals.reraDoc,
      approvalDoc: projectData.legalApprovals.approvalDoc,
      occupancyCert: projectData.legalApprovals.occupancyCert,
      environmentClearance: projectData.legalApprovals.environmentClearance,
      salesPerson: projectData.legalApprovals.salesPerson,
      salesNumber: projectData.legalApprovals.salesNumber,
      salesEmail: projectData.legalApprovals.salesEmail,

      // Audit fields
      createdBy,
      updatedBy: createdBy,
    });

    return await projectRepository.save(project);
  }

  /**
   * Update an existing project
   */
  static async updateProject(id: string, options: UpdateProjectOptions): Promise<Project | null> {
    const { updatedBy, ...updateData } = options;

    // Verify the user exists
    const userRepository = await this.getUserRepository();
    const user = await userRepository.findOne({ where: { id: updatedBy } });

    if (!user) {
      throw new Error('User not found');
    }

    const projectRepository = await this.getRepository();
    const project = await projectRepository.findOne({ where: { id } });

    if (!project) {
      return null;
    }

    // Check for unique constraints if updating relevant fields
    if (updateData.basicDetails?.projectName && updateData.locationBuilder?.builder) {
      const existingProject = await projectRepository.findOne({
        where: {
          projectName: updateData.basicDetails.projectName,
          builderId: updateData.locationBuilder.builder
        }
      });

      if (existingProject && existingProject.id !== id) {
        throw new Error('Project with this name already exists for the selected builder');
      }
    }

    if (updateData.basicDetails?.reraNumber) {
      const existingRera = await projectRepository.findOne({
        where: { reraNumber: updateData.basicDetails.reraNumber }
      });

      if (existingRera && existingRera.id !== id) {
        throw new Error('Project with this RERA number already exists');
      }
    }

    let state;

    if (updateData?.locationBuilder?.cityId) {

      const stateRepository = await this.getStateRepository();
      state = await stateRepository.findOne({ where: { cities: { id: updateData?.locationBuilder?.cityId } } });

      console.log('first', state)

      if (!state) {
        throw new Error('State not found');
      }
    }

    // Update project fields
    const updateFields: any = { updatedBy };

    if (updateData.basicDetails) {
      Object.assign(updateFields, {
        projectName: updateData.basicDetails.projectName,
        tagline: updateData.basicDetails.tagline,
        description: updateData.basicDetails.description,
        projectType: updateData.basicDetails.projectType,
        projectStatus: updateData.basicDetails.projectStatus,
        launchDate: updateData.basicDetails.launchDate,
        possessionDate: updateData.basicDetails.possessionDate,
        reraNumber: updateData.basicDetails.reraNumber,
      });
    }

    if (updateData.locationBuilder) {
      Object.assign(updateFields, {
        builderId: updateData.locationBuilder.builder,
        projectAddress: updateData.locationBuilder.projectAddress,
        locality: updateData.locationBuilder.locality,
        landmark: updateData.locationBuilder.landmark,
        pincode: updateData.locationBuilder.pincode,
      });

      if (updateData?.locationBuilder?.cityId) {
        Object.assign(updateFields, {
          cityId: updateData.locationBuilder.cityId,
          stateId: state?.id,
        });
      }
    }

    if (updateData.projectSpecs) {
      Object.assign(updateFields, {
        totalArea: updateData.projectSpecs.totalArea,
        totalUnits: updateData.projectSpecs.totalUnits,
        totalTowers: updateData.projectSpecs.totalTowers,
        floorsPerTower: updateData.projectSpecs.floorsPerTower,
        unitConfigs: updateData.projectSpecs.unitConfigs,
        openSpace: updateData.projectSpecs.openSpace,
        parkingSpaces: updateData.projectSpecs.parkingSpaces,
      });
    }

    if (updateData.amenities) {
      Object.assign(updateFields, {
        amenities: updateData.amenities.amenities,
        additionalAmenities: updateData.amenities.additionalAmenities,
        airportDistance: updateData.amenities.airportDistance,
        railwayDistance: updateData.amenities.railwayDistance,
        schoolsNearby: updateData.amenities.schoolsNearby,
        hospitalsNearby: updateData.amenities.hospitalsNearby,
      });
    }

    if (updateData.pricingMedia) {
      Object.assign(updateFields, {
        startingPrice: updateData.pricingMedia.startingPrice,
        avgPriceSqft: updateData.pricingMedia.avgPriceSqft,
        paymentPlan: updateData.pricingMedia.paymentPlan,
        coverImage: updateData.pricingMedia.coverImage,
        galleryImages: updateData.pricingMedia.galleryImages,
        videoUrl: updateData.pricingMedia.videoUrl,
        virtualTour: updateData.pricingMedia.virtualTour,
        projectBrochure: updateData.pricingMedia.projectBrochure,
      });
    }

    if (updateData.legalApprovals) {
      Object.assign(updateFields, {
        reraDoc: updateData.legalApprovals.reraDoc,
        approvalDoc: updateData.legalApprovals.approvalDoc,
        occupancyCert: updateData.legalApprovals.occupancyCert,
        environmentClearance: updateData.legalApprovals.environmentClearance,
        salesPerson: updateData.legalApprovals.salesPerson,
        salesNumber: updateData.legalApprovals.salesNumber,
        salesEmail: updateData.legalApprovals.salesEmail,
      });
    }

    // Update project
    Object.assign(project, updateFields);
    return await projectRepository.save(project);
  }

  /**
   * Get project by ID
   */
  static async getProjectById(id: string): Promise<Project | null> {
    const projectRepository = await this.getRepository();
    return await projectRepository.findOne({
      where: { id },
      relations: ['builder', 'city', 'state', 'createdByUser', 'updatedByUser', 'locality']
    });
  }

  /**
   * Get all projects with pagination
   */
  static async getAllProjects(page: number = 1, limit: number = 10): Promise<{
    projects: Project[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const projectRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    const [projects, total] = await projectRepository.findAndCount({
      relations: ['builder', 'city', 'state', 'locality'],
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Search projects by name, builder, or location
   */
  static async searchProjects(
    query: string,
    page: number = 1,
    limit: number = 10
  ): Promise<{
    projects: Project[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const projectRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    const queryBuilder = projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.builder', 'builder')
      .leftJoinAndSelect('project.city', 'city')
      .leftJoinAndSelect('project.state', 'state')
      .leftJoinAndSelect('project.createdByUser', 'createdByUser')
      .leftJoinAndSelect('project.updatedByUser', 'updatedByUser')
      .where('LOWER(project.projectName) LIKE LOWER(:query)', { query: `%${query}%` })
      .orWhere('LOWER(builder.builderName) LIKE LOWER(:query)', { query: `%${query}%` })
      .orWhere('LOWER(project.locality) LIKE LOWER(:query)', { query: `%${query}%` })
      .orWhere('LOWER(city.name) LIKE LOWER(:query)', { query: `%${query}%` })
      .orderBy('project.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [projects, total] = await queryBuilder.getManyAndCount();

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Get projects with optional filters
   */
  static async getProjectsWithFilters(
    page: number = 1,
    limit: number = 10,
    search?: string,
    stateId?: string,
    cityId?: string,
    builderId?: string,
    projectType?: string,
    projectStatus?: string
  ): Promise<{
    projects: Project[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const projectRepository = await this.getRepository();
    const skip = (page - 1) * limit;

    let queryBuilder = projectRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.builder', 'builder')
      .leftJoinAndSelect('project.city', 'city')
      .leftJoinAndSelect('project.state', 'state')
      .leftJoinAndSelect('project.locality', 'locality')
      .leftJoinAndSelect('project.createdByUser', 'createdByUser')
      .leftJoinAndSelect('project.updatedByUser', 'updatedByUser');

    // Add filters
    if (stateId) {
      queryBuilder = queryBuilder.andWhere('project.stateId = :stateId', { stateId });
    }

    if (cityId) {
      queryBuilder = queryBuilder.andWhere('project.cityId = :cityId', { cityId });
    }

    if (builderId) {
      queryBuilder = queryBuilder.andWhere('project.builderId = :builderId', { builderId });
    }

    if (projectType) {
      queryBuilder = queryBuilder.andWhere('project.projectType = :projectType', { projectType });
    }

    if (projectStatus) {
      queryBuilder = queryBuilder.andWhere('project.projectStatus = :projectStatus', { projectStatus });
    }

    // Add search filter if provided
    if (search) {
      queryBuilder = queryBuilder
        .andWhere('(LOWER(project.projectName) LIKE LOWER(:search) OR LOWER(builder.builderName) LIKE LOWER(:search) OR LOWER(locality.name) LIKE LOWER(:search) OR LOWER(city.name) LIKE LOWER(:search))',
          { search: `%${search}%` });
    }

    queryBuilder = queryBuilder
      .orderBy('project.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [projects, total] = await queryBuilder.getManyAndCount();

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Delete a project
   */
  static async deleteProject(id: string): Promise<boolean> {
    const projectRepository = await this.getRepository();
    const result = await projectRepository.delete(id);
    return (result.affected || 0) > 0;
  }

  /**
   * Get project summary info
   */
  static async getProjectSummary(id: string): Promise<ProjectInfo | null> {
    const project = await this.getProjectById(id);

    if (!project) {
      return null;
    }

    return {
      id: project.id,
      projectName: project.projectName,
      tagline: project.tagline,
      projectType: project.projectType,
      projectStatus: project.projectStatus,
      builder: {
        id: project.builder.id,
        builderName: project.builder.builderName,
        brandName: project.builder.brandName,
      },
      city: {
        id: project.city.id,
        name: project.city.name,
      },
      state: {
        id: project.state.id,
        name: project.state.name,
      },

      totalUnits: project.totalUnits,
      createdBy: project.createdBy,
      updatedBy: project.updatedBy,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}
