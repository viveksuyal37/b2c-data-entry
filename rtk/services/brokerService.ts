import { baseApi } from '@/rtk/services/base';
import { CreateBrokerData } from '@/zodSchemas/broker-api.schema';

export interface BrokerInfo {
  id: string;
  agencyName: string;
  contactPerson: string;
  contactPersonEmail: string;
  contactPersonPhone: string;
  firmType: string;
  yearEstablished: number;
  mobile: string;
  altMobile: string;
  emailId: string;
  altEmail: string;
  address1: string;
  lat: number;
  long: number;
  address2: string;

  state: State;
  stateId: string;

  city: City;
  cityId: string;

  pincode: string;
  website: string;

  rera: string;
  reraUpload: string;

  pan: string;
  panUpload: string;

  gst: string;
  gstUpload: string;

  aadhaar: string;
  aadhaarUpload: string;

  agencyReg: string;
  signatory: string;
  signatoryId: string;

  picture: string;
  bio: string;

  experience: number;
  license: string;

  specialization: string[];


  locations: City[];
  propertiesListed: number;
  languages: string;

  teamSize: number;
  branches: number;
  branchDetails: string;
  teamDetails: string;

  facebook: string;
  instagram: string;
  linkedin: string;
  youtube: string;

  status: string;

  createdByUser: User;
  createdBy: string;


  updatedByUser: User | null;
  updatedBy: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface State {
  id: string;
  name: string;
  stateCode: string;
  location: GeoLocation;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface City {
  id: string;
  name: string;
  location: GeoLocation;
  status: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  countryId: string;
}

export interface GeoLocation {
  type: "Point";
  coordinates: [number, number];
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


export interface BrokersResponse {
  brokers: BrokerInfo[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface GetBrokersParams {
  page?: number;
  limit?: number;
  search?: string;
  stateId?: string;
  cityId?: string;
}

// Define the API
export const brokerApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // GET all brokers with pagination and search
    getBrokers: builder.query<BrokersResponse, GetBrokersParams>({
      query: ({ page = 1, limit = 10, search, stateId, cityId } = {}) => {
        const params = new URLSearchParams();
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        if (search) params.append('search', search);
        if (stateId) params.append('stateId', stateId);
        if (cityId) params.append('cityId', cityId);

        return `/brokers/?${params.toString()}`;
      },
      providesTags: ['Broker'],
    }),

    // POST create a new broker
    createBroker: builder.mutation<BrokerInfo, CreateBrokerData>({
      query: (brokerData) => ({
        url: '/brokers',
        method: 'POST',
        body: brokerData,
      }),
      invalidatesTags: ['Broker'],
    }),

    // GET single broker by ID
    getBrokerById: builder.query<BrokerInfo, string>({
      query: (id) => `/brokers/${id}`,
      providesTags: (result, error, id) => [{ type: 'Broker', id }],
    }),

    // PUT update broker
    updateBroker: builder.mutation<BrokerInfo, { id: string; data: Partial<CreateBrokerData> }>({
      query: ({ id, data }) => ({
        url: `/brokers/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Broker', id }, 'Broker'],
    }),

    // DELETE broker
    deleteBroker: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/brokers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Broker', id }, 'Broker'],
    }),
  }),
});

// Export hooks for usage in functional components
export const {
  useGetBrokersQuery,
  useCreateBrokerMutation,
  useGetBrokerByIdQuery,
  useUpdateBrokerMutation,
  useDeleteBrokerMutation,
} = brokerApi;

// Export the reducer
export default brokerApi.reducer;
