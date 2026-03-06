import { baseApi } from "@/rtk/services/base";

// Define the types based on the LocationRepository response

export interface City {
  id: string;
  name: string;
  location: {
    "type": "Point",
    "coordinates": Number[]
  }
}


export interface LocationCity {
  id: string;
  name: string;
}

export interface LocationState {
  id: string;
  name: string;
  stateCode?: string;
  cities: LocationCity[];
}

export interface LocationsResponse {
  success: boolean;
  data: LocationState[];
  message: string;
}

export interface CitiesResponse {
  success: boolean;
  data: City[];
  message: string;
  count: number;
}

export interface CitiesQueryParams {
  name: string;
  limit?: number;
  country?: string;
  iso2?: string;
}

export const locationApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getLocations: build.query<LocationsResponse, void>({
      query: () => ({
        url: '/locations',
        method: 'GET',
      }),
      providesTags: [],
    }),
    getCitiesByName: build.query<CitiesResponse, CitiesQueryParams>({
      query: ({ name, limit = 5, iso2 = "IN" }) => ({
        url: `/locations/cities?name=${encodeURIComponent(name)}&limit=${limit}&iso2=${iso2}`,
        method: 'GET',
      }),
      providesTags: [],
    }),
  }),
});

export const { useGetLocationsQuery, useLazyGetCitiesByNameQuery } = locationApi;