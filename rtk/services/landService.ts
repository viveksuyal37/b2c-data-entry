import { baseApi } from '@/rtk/services/base';

export interface LandProperty {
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
  landType: string;
  area: number;
  areaUnit: string;
  length?: number;
  lengthUnit?: string;
  breadth?: number;
  breadthUnit?: string;
  facing?: string;
  landPlotNumber?: string;
  roadWidth?: number;
  boundaryWall: string;
  waterConnection: string;
  electricityConnection: string;
  approvedBy: string;
  nearbyLandmark?: string;
  address: string;
  description: string;
  brokerage?: number;
  registrationOffers?: string;
  connectivityAmenities: string[];
  irrigationAmenities: string[];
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

export interface LandPropertyResponse {
  success: boolean;
  data: LandProperty[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SingleLandPropertyResponse {
  success: boolean;
  data: LandProperty;
  message?: string;
}

export interface CreateLandPropertyRequest {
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
  landType: string;
  area: number;
  areaUnit: string;
  length?: number;
  lengthUnit?: string;
  breadth?: number;
  breadthUnit?: string;
  facing?: string;
  landPlotNumber?: string;
  roadWidth?: number;
  boundaryWall: string;
  waterConnection: string;
  electricityConnection: string;
  approvedBy: string;
  nearbyLandmark?: string;
  address: string;
  description: string;
  brokerage?: number;
  registrationOffers?: string;
  amenities: string[];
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

export const landService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLandProperties: builder.query<LandPropertyResponse, { page?: number; limit?: number; search?: string, cityId?: string }>({
      query: ({ page = 1, limit = 10, search = '', cityId } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          cityId: cityId || '',
        });

        if (search.trim()) {
          params.append('search', search);
        }

        return `/properties/land?${params.toString()}`;
      },
      providesTags: ['LandProperty'],
    }),
    getLandProperty: builder.query<SingleLandPropertyResponse, string>({
      query: (id) => `/properties/land/${id}`,
      providesTags: (result, error, id) => [{ type: 'LandProperty', id }],
    }),
    createLandProperty: builder.mutation<SingleLandPropertyResponse, CreateLandPropertyRequest>({
      query: (body) => ({
        url: '/properties/land',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['LandProperty'],
    }),
    updateLandProperty: builder.mutation<SingleLandPropertyResponse, { id: string; data: Partial<CreateLandPropertyRequest> }>({
      query: ({ id, data }) => ({
        url: `/properties/land/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'LandProperty', id }, 'LandProperty'],
    }),
    deleteLandProperty: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/properties/land/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['LandProperty'],
    }),
  }),
});

export const {
  useGetLandPropertiesQuery,
  useGetLandPropertyQuery,
  useCreateLandPropertyMutation,
  useUpdateLandPropertyMutation,
  useDeleteLandPropertyMutation,
} = landService;