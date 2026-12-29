"use client";

import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import {
  getSession,
  signIn,
  signOut,
  signUp,
  type AuthUser,
  type SignInInput,
  type SignUpInput,
} from "@/lib/api/auth";
import { broadcastSignedOut } from "./auth-channel";
import { authKeys } from "./auth-keys";

export const sessionQueryOptions = queryOptions({
  queryKey: authKeys.session,
  queryFn: getSession,
  staleTime: 60_000,
  retry: false,
});

export function useSession() {
  return useQuery(sessionQueryOptions);
}

function clearUserScopedQueries(queryClient: QueryClient): void {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== "auth",
  });
}

export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SignInInput) => signIn(input),
    onSuccess: (user: AuthUser) => {
      clearUserScopedQueries(queryClient);
      queryClient.setQueryData(authKeys.session, user);
    },
  });
}

export function useSignUp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SignUpInput) => signUp(input),
    onSuccess: (user: AuthUser) => {
      clearUserScopedQueries(queryClient);
      queryClient.setQueryData(authKeys.session, user);
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      clearUserScopedQueries(queryClient);
      queryClient.setQueryData(authKeys.session, null);
      broadcastSignedOut();
    },
  });
}
