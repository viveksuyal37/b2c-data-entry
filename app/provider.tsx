'use client';

import { store } from '@/rtk/store';
import { Provider } from 'react-redux';
import { SessionProvider } from '@/components/auth/SessionProvider';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <SessionProvider>
        {children}
      </SessionProvider>
    </Provider>
  );
}
