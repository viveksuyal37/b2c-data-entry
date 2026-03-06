import { baseApi } from '@/rtk/services/base';
import { createProjectSchemaForApi, projectSchema, updateProjectSchemaForApi } from '@/zodSchemas';
import z from 'zod';

// Create Project API Schema
export const createProjectSchema = projectSchema;
export const updateProjectSchema = projectSchema.partial();

export type CreateProjectData = z.infer<typeof createProjectSchemaForApi>;
export type UpdateProjectData = z.infer<typeof updateProjectSchemaForApi>;
// Define the project response types

export interface ProjectInfo {
  id: string;
  projectName: string;
  tagline: string;
  description: string;
  projectType: string;
  projectStatus: string;
  launchDate: string;
  possessionDate: string;
  reraNumber: string;

  builder: Builder;
  builderId: string;

  projectAddress: string;
  locality: {
    lat: number,
    long: number,
    name: string,
    placeId: string,
    placeType: string[],
    formattedAddress: string,
  };
  lat: number;
  long: number;
  landmark: string;

  city: City;
  cityId: string;

  state: State;
  stateId: string;

  pincode: string;
  latitude: string;
  longitude: string;

  totalArea: string;
  totalUnits: number;
  totalTowers: number;
  floorsPerTower: number;

  unitConfigs: UnitConfigs;

  openSpace: number;
  parkingSpaces: number;

  amenities: any[];
  additionalAmenities: string;

  //remove both fields when backend updated
  startingPrice: string;
  avgPriceSqft: string;

  airportDistance: number;
  railwayDistance: number;
  schoolsNearby: string;
  hospitalsNearby: string;

  paymentPlan: string;

  coverImage: string;
  galleryImages: string[];
  videoUrl: string;
  virtualTour: string;
  projectBrochure: string;
  reraDoc: string;
  approvalDoc: string;
  occupancyCert: string;
  environmentClearance: string;

  salesPerson: string;
  salesNumber: string;
  salesEmail: string;

  createdByUser: User;
  createdBy: string;

  updatedByUser: User;
  updatedBy: string;

  createdAt: string;
  updatedAt: string;
}

export interface Builder {
  id: string;
  builderName: string;
  brandName: string;
  companyType: string;
  yearEstablished: number;

  headOffice: string;
  corporateOffice: string;

  stateId: string;
  cityId: string;

  contactPerson: string;
  designation: string;
  email: string;
  phone: string;
  mobile: string;
  altMobile: string;
  altEmail: string;

  website: string;

  pan: string;
  panUpload: string;

  gst: string;
  gstUpload: string;

  cin: string;
  cinUpload: string;

  signatory: string;
  signatoryId: string;
  logo: string;
  banner: string;

  about: string;
  mission: string;

  completed: number;
  ongoing: number;
  upcoming: number;

  highlights: string;
  awards: string;
  brochure: string;

  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;
  twitter: string;

  createdBy: string;
  updatedBy: string;

  createdAt: string;
  updatedAt: string;
}

export interface City {
  id: string;
  name: string;
  location: LocationPoint;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  countryId: string;
}

export interface State {
  id: string;
  name: string;
  stateCode: string;
  location: LocationPoint;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface LocationPoint {
  type: "Point";
  coordinates: [number, number];
}

export interface UnitConfigs {
  "1bhk": UnitConfigItem;
  "2bhk": UnitConfigItem;
  "3bhk": UnitConfigItem;
  "4bhk": UnitConfigItem;
  penthouse: UnitConfigItem;
}

export interface UnitConfigItem {
  enabled: boolean;
  units: number;
  size: number;
  priceRangeTo: string;
  priceRangeFrom: string
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}


export interface ProjectsResponse {
  projects: ProjectInfo[];
  total: number;
  page: number;
  totalPages: number;
}

export interface GetProjectsParams {
  page?: number;
  limit?: number;
  search?: string;
  stateId?: string;
  cityId?: string;
  builderId?: string;
  projectType?: string;
  projectStatus?: string;
}

// Define the API
export const projectApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET all projects with pagination and search
    getProjects: builder.query<ProjectsResponse, GetProjectsParams>({
      query: ({
        page = 1,
        limit = 10,
        search,
        stateId,
        cityId,
        builderId,
        projectType,
        projectStatus
      } = {}) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        if (search) params.append('search', search);
        if (stateId) params.append('stateId', stateId);
        if (cityId) params.append('cityId', cityId);
        if (builderId) params.append('builderId', builderId);
        if (projectType) params.append('projectType', projectType);
        if (projectStatus) params.append('projectStatus', projectStatus);

        return `/projects?${params.toString()}`;
      },
      providesTags: ['Project'] as any,
    }),

    // POST create a new project
    createProject: builder.mutation<ProjectInfo, CreateProjectData>({
      query: (projectData) => ({
        url: '/projects',
        method: 'POST',
        body: projectData,
      }),
      invalidatesTags: ['Project'] as any,
    }),

    // GET single project by ID
    getProjectById: builder.query<ProjectInfo, string>({
      query: (id) => `/projects/${id}`,
      providesTags: (result, error, id) => [{ type: 'Project' as any, id }],
    }),

    // PUT update project
    updateProject: builder.mutation<ProjectInfo, { id: string; data: UpdateProjectData }>({
      query: ({ id, data }) => ({
        url: `/projects/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Project' as any, id }, 'Project' as any],
    }),

    // DELETE project
    deleteProject: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/projects/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Project' as any, id }, 'Project' as any],
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  useGetProjectsQuery,
  useCreateProjectMutation,
  useGetProjectByIdQuery,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useLazyGetProjectsQuery
} = projectApi;

// Export the reducer
export default projectApi.reducer;
