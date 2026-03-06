import { getSession, removeSession, updateSessionToken } from '@/lib/auth/session';
import { clearCredentials, setCredentials } from '@/rtk/slices/authSlice';
import type { RootState } from '@/rtk/store';
import { BaseQueryFn, createApi, FetchArgs, fetchBaseQuery, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';

// Create a mutex to prevent concurrent token refresh attempts
const mutex = new Mutex();

// Custom base query with refresh token logic
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  // Wait until the mutex is available without locking it
  await mutex.waitForUnlock();

  const baseQuery = fetchBaseQuery({
    baseUrl: '/api',
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  });

  // Try the initial request
  let result = await baseQuery(args, api, extraOptions);

  // If we get a 401, try to refresh the token
  if (result.error && result.error.status === 401) {
    // Check if the mutex is locked (another refresh is in progress)
    if (!mutex.isLocked()) {
      // Acquire the mutex to prevent other requests from refreshing simultaneously
      const release = await mutex.acquire();
      
      try {
        // Get the current session to access the refresh token
        const session = await getSession();
        
        if (session?.refreshToken) {
          // Try to refresh the token
          const refreshResult = await baseQuery(
            {
              url: '/auth/refresh',
              method: 'POST',
              headers: {
                'authorization': `Bearer ${session.refreshToken}`,
              },
              body: {
                refreshToken: session.refreshToken,
              },
            },
            api,
            extraOptions
          );

          if (refreshResult.data) {
            // Extract the new access token from the response
            const refreshData = refreshResult.data as { accessToken: string, refreshToken: string };
            
            // Update the session cookie with the new access token
            await updateSessionToken(refreshData.accessToken, refreshData.refreshToken);
            
            // Update Redux state with new credentials
            if (session.user) {
              api.dispatch(setCredentials({
                user: session.user,
                accessToken: refreshData.accessToken,
              }));
            }
          } else {
            // Refresh failed, clear everything and logout
            await removeSession();
            api.dispatch(clearCredentials());
          }
        } else {
          // No refresh token available, clear everything
          await removeSession();
          api.dispatch(clearCredentials());
        }
      } catch (error) {
        // Refresh process failed, clear everything
        console.error('Token refresh failed:', error);
        await removeSession();
        api.dispatch(clearCredentials());
      } finally {
        // Always release the mutex
        release();
      }
    }

    // Wait for any ongoing refresh to complete
    await mutex.waitForUnlock();
    
    // Retry the original request with the potentially new token
    result = await baseQuery(args, api, extraOptions);
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth', 'User', 'Builder', 'Broker', 'Project', 'ResidentialProperty', 'CommercialProperty', 'LandProperty'],
  endpoints: () => ({}),
});
