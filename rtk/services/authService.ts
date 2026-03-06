import { getSession, removeSession, setSession, updateSessionToken } from "@/lib/auth/session";
import { LoginRequest, LoginResponse, RefreshTokenResponse } from "@/lib/auth/types";
import { baseApi } from "@/rtk/services/base";
import { clearCredentials, setCredentials } from "@/rtk/slices/authSlice";

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          // Set session in httpOnly cookie
          await setSession({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          });

          // Update Redux state
          dispatch(setCredentials({
            user: data.user,
            accessToken: data.accessToken,
          }));
        } catch (error) {
          console.error('Login failed:', error);
        }
      },
      invalidatesTags: ['Auth'],
    }),
    logout: build.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          console.error('Logout API call failed:', error);
        } finally {
          // Always clear local state and cookies, even if API call fails
          await removeSession();
          dispatch(clearCredentials());
        }
      },
      invalidatesTags: ['Auth'],
    }),
    refreshToken: build.mutation<RefreshTokenResponse, void>({
      query: () => ({
        url: '/auth/refresh-token',
        method: 'POST',
      }),
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          // Update session cookie with new token
          await updateSessionToken(data.accessToken, data.refreshToken);

          // Get current session to update Redux state
          const currentSession = await getSession();
          if (currentSession) {
            dispatch(setCredentials({
              user: currentSession.user,
              accessToken: data.accessToken,
            }));
          }
        } catch (error) {
          console.error('Token refresh failed:', error);
          // If refresh fails, clear everything
          await removeSession();
          dispatch(clearCredentials());
        }
      },
    }),
  }),
});

export const { useLoginMutation, useLogoutMutation, useRefreshTokenMutation } = authApi;
