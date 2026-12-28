import { QueryCache, QueryClient } from "@tanstack/react-query";
import { authKeys } from "@/features/auth/auth-keys";
import { ApiError, isSessionError } from "@/lib/api/client";

function shouldRetry(failureCount: number, error: unknown): boolean {
  if (
    error instanceof ApiError &&
    error.kind === "http" &&
    error.status !== null &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return false;
  }

  return failureCount < 2;
}

export function makeQueryClient(): QueryClient {
  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (isSessionError(error)) {
          queryClient.setQueryData(authKeys.session, null);
        }
      },
    }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });

  return queryClient;
}
