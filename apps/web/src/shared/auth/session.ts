import { contract, type Session } from '@app/contracts';
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import { ApiError, call } from '@/shared/api';

export const sessionKeys = { current: ['session'] as const };

/**
 * The signed-in user and their workspaces, or `null` when signed out.
 * The httpOnly cookie can't be read from JS, so `/auth/me` is the only way to know.
 */
export const sessionQuery = queryOptions({
  queryKey: sessionKeys.current,
  queryFn: async (): Promise<Session | null> => {
    try {
      return await call(contract.auth.me);
    } catch (error) {
      if (isUnauthorized(error)) return null;
      throw error;
    }
  },
  // Changes only on sign-in / sign-up / sign-out, which update it directly.
  staleTime: Infinity,
});

export const useSession = () => useQuery(sessionQuery).data ?? null;

/** After sign-in / sign-up: store the session the API returned. */
export const setSession = (qc: QueryClient, session: Session | null) =>
  qc.setQueryData(sessionKeys.current, session);

export const useSignOut = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => call(contract.auth.signOut),
    onSuccess: () => {
      qc.clear(); // drop every cached response of the previous user
      setSession(qc, null);
    },
  });
};

export const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.statusCode === 401;
