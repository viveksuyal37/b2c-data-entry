import { configureStore } from '@reduxjs/toolkit';
import authReducer from '@/rtk/slices/authSlice';
import { baseApi } from '@/rtk/services/base';
import { s3baseApi } from '@/rtk/services/s3Service';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [baseApi.reducerPath]: baseApi.reducer,
    [s3baseApi.reducerPath]: s3baseApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(baseApi.middleware)
      .concat(s3baseApi.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
