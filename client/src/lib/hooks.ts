import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import type { Member } from "@shared/schema";

// Locations
export function useLocations() {
  return useQuery({
    queryKey: ["locations"],
    queryFn: api.locations.list,
  });
}

export function useLocation(id: string | undefined) {
  return useQuery({
    queryKey: ["location", id],
    queryFn: () => api.locations.get(id!),
    enabled: !!id,
  });
}

export function useCreateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.locations.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locations"] });
    },
  });
}

export function useUpdateLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<{ name: string; address?: string; notes?: string }> }) =>
      api.locations.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locations"] });
    },
  });
}

export function useSyncLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.locations.sync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locations"] });
    },
  });
}

export function useDeleteLocation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.locations.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["locations"] });
    },
  });
}

// Rooms
export function useAllRooms() {
  return useQuery({
    queryKey: ["rooms", "all"],
    queryFn: api.rooms.listAll,
  });
}

export function useRooms(locationId: string | undefined) {
  return useQuery({
    queryKey: ["rooms", locationId],
    queryFn: () => api.rooms.list(locationId!),
    enabled: !!locationId,
  });
}

export function useRoom(id: string | undefined) {
  return useQuery({
    queryKey: ["room", id],
    queryFn: () => api.rooms.get(id!),
    enabled: !!id,
  });
}

export function useCreateRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.rooms.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

export function useSyncRoom() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.rooms.sync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

// Containers
export function useAllContainers() {
  return useQuery({
    queryKey: ["containers", "all"],
    queryFn: api.containers.listAll,
  });
}

export function useContainers(roomId: string | undefined) {
  return useQuery({
    queryKey: ["containers", roomId],
    queryFn: () => api.containers.list(roomId!),
    enabled: !!roomId,
  });
}

export function useContainer(containerId: string | undefined) {
  return useQuery({
    queryKey: ["container", containerId],
    queryFn: () => api.containers.get(containerId!),
    enabled: !!containerId,
  });
}

export function useCreateContainer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.containers.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });
}

export function useSyncContainer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.containers.sync,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["containers"] });
    },
  });
}

// Items
export function useAllItems() {
  return useQuery({
    queryKey: ["items", "all"],
    queryFn: api.items.listAll,
  });
}

export function useItems(containerId: string | undefined) {
  return useQuery({
    queryKey: ["items", containerId],
    queryFn: () => api.items.list(containerId!),
    enabled: !!containerId,
  });
}

export function useItem(itemId: string | undefined) {
  return useQuery({
    queryKey: ["item", itemId],
    queryFn: () => api.items.get(itemId!),
    enabled: !!itemId,
  });
}

export function useSearchItems(query: string) {
  return useQuery({
    queryKey: ["items", "search", query],
    queryFn: () => api.items.search(query),
    enabled: query.length > 0,
  });
}

// Members
export function useMembers() {
  return useQuery({
    queryKey: ["members"],
    queryFn: api.members.list,
  });
}

export function useCreateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.members.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

export function useUpdateMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Member> }) => api.members.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

export function useDeleteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.members.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["members"] });
    },
  });
}

// Credits
export function useCredits() {
  return useQuery({
    queryKey: ["credits"],
    queryFn: api.credits.get,
  });
}

export function useCreditPackages() {
  return useQuery({
    queryKey: ["credits", "packages"],
    queryFn: api.credits.packages,
  });
}

export function useCheckCredits() {
  return useMutation({
    mutationFn: api.credits.check,
  });
}

export function useDeductCredits() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (amount?: number) => api.credits.deduct(amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
    },
  });
}

export function useClaimTestCredits() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.credits.claimTest(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["credits"] });
    },
  });
}

export function useCreateCheckout() {
  return useMutation({
    mutationFn: (packageId: string) => api.payments.createCheckout(packageId),
  });
}

// Auth
export function useAuth() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me", { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to check auth");
      return res.json();
    },
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/auth/logout", { 
        method: "POST",
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to logout");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth"] });
      queryClient.clear();
    },
  });
}
