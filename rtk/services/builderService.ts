import { Builder } from "@/entities/builder.entity";
import { baseApi } from "@/rtk/services/base";
import { CreateBuilderData, UpdateBuilderData } from "@/zodSchemas";

// API Response Types
export interface BuilderListResponse {
  builders: Builder[];
  total: number;
  page: number;
  totalPages: number;
}

export interface BuilderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  stateId?: string;
  cityId?: string;
}

export const builderApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    createBuilder: build.mutation<Builder, CreateBuilderData>({
      query: (body: CreateBuilderData) => ({
        url: '/builders/',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Builder'],
    }),

    getAllBuilders: build.query<BuilderListResponse, BuilderQueryParams>({
      query: ({ page = 1, limit = 10, search, stateId, cityId } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: limit.toString(),
        });

        if (search) {
          params.append('search', search);
        }

        if (stateId) {
          params.append('stateId', stateId);
        }

        if (cityId) {
          params.append('cityId', cityId);
        }

        return {
          url: `/builders/?${params.toString()}`,
          method: 'GET',
        };
      },
      providesTags: ['Builder'],
    }),

    updateBuilder: build.mutation<Builder, { id: string } & UpdateBuilderData>({
      query: ({ id, ...body }) => ({
        url: `/builders/${id}`,
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Builder'],
    }),

    // GET single builder by ID
    getBuilderById: build.query<Builder, string>({
      query: (id) => `/builders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Builder', id }],
    }),

    // DELETE builder
    deleteBuilder: build.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/builders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Builder', id }, 'Builder'],
    }),
  }),
});

export const {
  useCreateBuilderMutation,
  useGetAllBuildersQuery,
  useUpdateBuilderMutation,
  useGetBuilderByIdQuery,
  useDeleteBuilderMutation,
} = builderApi;
