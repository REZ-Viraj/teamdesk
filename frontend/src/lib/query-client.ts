import { QueryClient, type DefaultOptions } from '@tanstack/react-query';
import { ApiError } from './api-client';

const queryConfig: DefaultOptions = {
  queries: {
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 1;
    },
  },
  mutations: {
    retry: false,
  },
};

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: queryConfig,
  });
}
