import { baseApi } from "@/rtk/services/base";


export const userApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    me: build.query({
      query: () => ({
        url: '/users/me',
        method: 'GET',
      }),
    }),
 
  }),
});

export const { useMeQuery } = userApi;
