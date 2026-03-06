'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function page() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/builders');
  }, [router]);

  return null; // or a loading spinner
}
