import { baseApi } from '@/rtk/services/base';
import { ProjectInfo } from '@/rtk/services/projectService';

export interface ResidentialProperty {
  id: string;
  listingType: string;
  locality: {
    name: string;
    lat: number;
    long: number;
    placeId: string;
    placeType?: string[];
    formattedAddress: string;
  };
  cityId: string;
  city?: any;
  propertyTitle: string;
  description: string;
  propertySubType?: string;
  projectId?: string;
  projectName?: string;
  project?: ProjectInfo;
  nearbyLandmark?: string;
  bhk?: string;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  ageOfProperty?: number;
  carpetArea: number;
  saleableArea: number;
  builtupArea?: number;
  facing?: string;
  flatNo?: string;
  floorNo?: string;
  totalFloors?: number;
  yearBuilt?: number;
  passengerLifts?: number;
  serviceLifts?: number;
  numberOfStaircase?: number;
  hasServantRoom: string;
  furnishingStatus: string;
  isParkingAvailable: string;
  parkingDetails?: any[];
  societyAmenities: string[];
  propertyFeatures: string[];
  powerBackupOption: string;
  waterAvailability: string;
  additionalFeatures?: string;
  ownershipType?: string;
  ownerName?: string;
  ownerAddress?: string;
  possessionStatus: string;
  ageOfOwnership: number;
  renewalStatus?: string;
  leaseholdExpiryDate?: string;
  leaseDuration?: number;
  postedBy: string;
  isTransferChargesApplicable: string;
  occupancyCertificate?: string;
  isPreRentedOrLeased?: string;
  expectedPrice?: number;
  monthlyRent?: number;
  bookingAmount?: number;
  brokerage?: number;
  securityAmount?: number;
  lockInPeriod?: number;
  isMaintenanceChargesIncluded: string;
  maintenanceCharge?: number;
  maintenanceFrequency?: string;
  consentOfBrokers: string;
  taxAndGovChargesIncluded?: string;
  stampDutyAndRegistrationExpense: string;
  upsInverterChargesIncluded?: string;
  isPriceNegotiable: string;
  priceIncludes: string[];
  images: string[];
  videoUrl?: string;
  createdBy: string;
  updatedBy: string;
  creator?: any;
  updater?: any;
  createdAt: string;
  updatedAt: string;
}

export interface ResidentialPropertyResponse {
  success: boolean;
  data: ResidentialProperty[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SingleResidentialPropertyResponse {
  success: boolean;
  data: ResidentialProperty;
  message?: string;
}

export interface CreateResidentialPropertyRequest {
  listingType: string;
  localityMetadata: {
    lat: number;
    long: number;
    name: string;
    placeId: string;
    placeType?: string[];
    formattedAddress: string;
  };
  cityId: string;
  propertyTitle: string;
  description: string;
  propertySubType?: string;
  projectId?: string;
  nearbyLandmark?: string;
  bhk?: string;
  bedrooms?: number;
  bathrooms?: number;
  balconies?: number;
  ageOfProperty?: number;
  carpetArea: number;
  saleableArea: number;
  builtupArea?: number;
  facing?: string;
  flatNo?: string;
  floorNo?: string;
  totalFloors?: number;
  yearBuilt?: number;
  passengerLifts?: number;
  serviceLifts?: number;
  numberOfStaircase?: number;
  hasServantRoom: string;
  furnishingStatus: string;
  isParkingAvailable: string;
  parkingDetails?: any[];
  amenities: string[];
  powerBackupOption: string;
  waterAvailability: string;
  additionalFeatures?: string;
  ownershipType?: string;
  ownerName?: string;
  ownerAddress?: string;
  possessionStatus: string;
  ageOfOwnership: number;
  renewalStatus?: string;
  leaseholdExpiryDate?: string;
  leaseDuration?: number;
  postedBy: string;
  isTransferChargesApplicable: string;
  occupancyCertificate?: string;
  isPreRentedOrLeased?: string;
  expectedPrice?: number;
  monthlyRent?: number;
  bookingAmount?: number;
  brokerage?: number;
  securityAmount?: number;
  lockInPeriod?: number;
  isMaintenanceChargesIncluded: string;
  maintenanceCharge?: number;
  maintenanceFrequency?: string;
  consentOfBrokers: string;
  taxAndGovChargesIncluded?: string;
  stampDutyAndRegistrationExpense: string;
  upsInverterChargesIncluded?: string;
  isPriceNegotiable: string;
  priceIncludes: string[];
  images: string[];
  videoUrl?: string;
}

export const residentialService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getResidentialProperties: builder.query<ResidentialPropertyResponse, { page?: number; limit?: number; search?: string, cityId?: string }>({
      query: ({ page = 1, limit = 10, search = '', cityId } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          cityId: cityId || '',
        });

        if (search.trim()) {
          params.append('search', search);
        }

        return `/properties/residential?${params.toString()}`;
      },
      providesTags: ['ResidentialProperty'],
    }),
    getResidentialProperty: builder.query<SingleResidentialPropertyResponse, string>({
      query: (id) => `/properties/residential/${id}`,
      providesTags: (result, error, id) => [{ type: 'ResidentialProperty', id }],
    }),
    createResidentialProperty: builder.mutation<SingleResidentialPropertyResponse, CreateResidentialPropertyRequest>({
      query: (body) => ({
        url: '/properties/residential',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['ResidentialProperty'],
    }),
    updateResidentialProperty: builder.mutation<SingleResidentialPropertyResponse, { id: string; data: Partial<CreateResidentialPropertyRequest> }>({
      query: ({ id, data }) => ({
        url: `/properties/residential/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'ResidentialProperty', id }, 'ResidentialProperty'],
    }),
    deleteResidentialProperty: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `properties/residential/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['ResidentialProperty'],
    }),
  }),
});

export const {
  useGetResidentialPropertiesQuery,
  useGetResidentialPropertyQuery,
  useCreateResidentialPropertyMutation,
  useUpdateResidentialPropertyMutation,
  useDeleteResidentialPropertyMutation,
} = residentialService;