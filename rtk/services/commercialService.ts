import { baseApi } from '@/rtk/services/base';
import { ProjectInfo } from '@/rtk/services/projectService';

export interface CommercialProperty {
  id: string;
  listingType: string;
  locality: {
    name: string;
    lat: number;
    long: number;
    placeId: string;
    placeType?: string[];
    formattedAddress: string;
  }
  cityId: string;
  city?: any;
  propertySubType: string;
  projectId?: string;
  projectName?: string;
  project?: ProjectInfo;
  availableFrom: string;
  ageOfProperty: string;
  zone: string;
  locationHub: string;
  sellableArea: number;
  sellableAreaUnit: string;
  carpetArea: number;
  carpetAreaUnit: string;
  totalFloors: number;
  yourFloor: number;
  numberOfStaircase?: number;
  serviceLifts?: number;
  passengerLifts?: number;
  conferenceRooms?: number;
  isParkingAvailable: string;
  parkingDetails?: any[];
  numberOfSeats?: number;
  numberOfCabins?: number;
  numberOfMeetingRooms?: number;
  privateWashrooms?: number;
  publicWashrooms?: number;
  nearbyLandmark?: string;
  address: string;
  description: string;
  propertyTitle: string;
  brokerageOption?: string;
  registrationOption?: string;
  infrastructureAmenities: string[];
  securityAmenities: string[];
  techAmenities: string[];
  comfortAmenities: string[];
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

export interface CommercialPropertyResponse {
  success: boolean;
  data: CommercialProperty[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SingleCommercialPropertyResponse {
  success: boolean;
  data: CommercialProperty;
  message?: string;
}

export interface CreateCommercialPropertyRequest {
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
  propertySubType: string;
  projectId?: string;
  availableFrom: string;
  ageOfProperty: string;
  zone: string;
  locationHub: string;
  sellableArea: number;
  sellableAreaUnit: string;
  carpetArea: number;
  carpetAreaUnit: string;
  totalFloors: number;
  yourFloor: number;
  numberOfStaircase?: number;
  serviceLifts?: number;
  passengerLifts?: number;
  conferenceRooms?: number;
  isParkingAvailable: string;
  parkingDetails?: any[];
  numberOfSeats?: number;
  numberOfCabins?: number;
  numberOfMeetingRooms?: number;
  privateWashrooms?: number;
  publicWashrooms?: number;
  nearbyLandmark?: string;
  address: string;
  description: string;
  brokerageOption?: string;
  registrationOption?: string;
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

export const commercialService = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCommercialProperties: builder.query<CommercialPropertyResponse, { page?: number; limit?: number; search?: string, cityId?: string }>({
      query: ({ page = 1, limit = 10, search = '', cityId } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
          cityId: cityId || '',
        });

        if (search.trim()) {
          params.append('search', search);
        }

        return `/properties/commercial?${params.toString()}`;
      },
      providesTags: ['CommercialProperty'],
    }),
    getCommercialProperty: builder.query<SingleCommercialPropertyResponse, string>({
      query: (id) => `/properties/commercial/${id}`,
      providesTags: (result, error, id) => [{ type: 'CommercialProperty', id }],
    }),
    createCommercialProperty: builder.mutation<SingleCommercialPropertyResponse, CreateCommercialPropertyRequest>({
      query: (body) => ({
        url: '/properties/commercial',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['CommercialProperty'],
    }),
    updateCommercialProperty: builder.mutation<SingleCommercialPropertyResponse, { id: string; data: Partial<CreateCommercialPropertyRequest> }>({
      query: ({ id, data }) => ({
        url: `/properties/commercial/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'CommercialProperty', id }, 'CommercialProperty'],
    }),
    deleteCommercialProperty: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/properties/commercial/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CommercialProperty'],
    }),
  }),
});

export const {
  useGetCommercialPropertiesQuery,
  useGetCommercialPropertyQuery,
  useCreateCommercialPropertyMutation,
  useUpdateCommercialPropertyMutation,
  useDeleteCommercialPropertyMutation,
} = commercialService;