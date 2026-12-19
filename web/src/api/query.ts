import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError, NetworkError, api, isAbortError, type CreateInvitationInput } from "./client";

export const queryKeys = {
  invitations: ["owner", "invitations"] as const,
  invitation: (invitationId: string) => ["owner", "invitations", invitationId] as const,
  publicInvitation: (token: string) => ["public", "invitations", token] as const,
  availability: (token: string, date: string, durationMinutes: number) =>
    ["availability", token, date, durationMinutes] as const,
};

export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1 || isAbortError(error)) {
    return false;
  }
  if (error instanceof NetworkError) {
    return true;
  }
  return error instanceof ApiError && error.status >= 500;
}

export function createQueryClient(options: { retryDelay?: number } = {}): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 0,
        retry: shouldRetryQuery,
        ...(options.retryDelay === undefined ? {} : { retryDelay: options.retryDelay }),
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export function useInvitations() {
  return useQuery({
    queryKey: queryKeys.invitations,
    queryFn: ({ signal }) => api.listInvitations({ signal }),
  });
}

export function useInvitation(invitationId: string) {
  return useQuery({
    queryKey: queryKeys.invitation(invitationId),
    queryFn: ({ signal }) => api.getInvitation(invitationId, { signal }),
  });
}

export function usePublicInvitation(token: string) {
  return useQuery({
    queryKey: queryKeys.publicInvitation(token),
    queryFn: ({ signal }) => api.getPublicInvitation(token, { signal }),
  });
}

export function useAvailability(
  token: string,
  date: string | undefined,
  durationMinutes: number | undefined,
) {
  const selectedDate = date ?? "";
  const selectedDuration = durationMinutes ?? 0;
  return useQuery({
    queryKey: queryKeys.availability(token, selectedDate, selectedDuration),
    queryFn: ({ signal }) =>
      api.getPublicAvailability(token, selectedDate, selectedDuration, { signal }),
    enabled: Boolean(token && date && durationMinutes),
  });
}

export function useCreateInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateInvitationInput) => api.createInvitation(input),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.invitations });
      void queryClient.invalidateQueries({ queryKey: queryKeys.invitation(created.id) });
    },
  });
}
