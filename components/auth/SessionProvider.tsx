'use client';

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setCredentials, setLoading } from '@/rtk/slices/authSlice';
import { getSession } from '@/lib/auth/session';

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useDispatch();

  useEffect(() => {
    const initializeSession = async () => {
      try {
        const session = await getSession();
        if (session) {
          dispatch(setCredentials({
            user: session.user,
            accessToken: session.accessToken,
          }));
        }
      } catch (error) {
        console.error('Failed to initialize session:', error);
      } finally {
        dispatch(setLoading(false));
      }
    };

    initializeSession();
  }, [dispatch]);

  return <>{children}</>;
}
