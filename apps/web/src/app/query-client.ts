import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/api';
import { isUnauthorized, sessionKeys, setSession } from '@/shared/auth';

/** A 401 from any request means the token expired or was revoked: treat as signed out. */
const onUnauthorized = (error: unknown) => {
  if (isUnauthorized(error)) setSession(queryClient, null);
};

export const queryClient: QueryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // The session query handles its own 401 (it resolves to `null`).
      if (query.queryKey[0] === sessionKeys.current[0]) return;
      onUnauthorized(error);
    },
  }),
  mutationCache: new MutationCache({ onError: onUnauthorized }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Client errors (4xx) won't fix themselves; retry server/network errors once.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.statusCode < 500) && failureCount < 1,
    },
  },
});
