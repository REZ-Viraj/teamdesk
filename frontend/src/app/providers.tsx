
'use client';

import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { usePathname, useRouter } from 'next/navigation';

import { Toaster } from '@/components/ui/sonner';
import { makeQueryClient } from '@/lib/query-client';
import { setUnauthorizedHandler } from '@/lib/api-client';

function UnauthorizedHandler() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const isRedirecting = useRef(false);

  useEffect(() => {
    isRedirecting.current = false;
  }, [pathname]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (isRedirecting.current) {
        return;
      }

      isRedirecting.current = true;
      queryClient.clear();

      const currentPath = `${window.location.pathname}${window.location.search}`;
      const loginUrl = `/login?redirect=${encodeURIComponent(currentPath)}`;

      router.replace(loginUrl);
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [queryClient, pathname, router]);

  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <UnauthorizedHandler />
      </Suspense>
      {children}
      <Toaster />
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
