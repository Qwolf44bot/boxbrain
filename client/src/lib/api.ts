import type { Location, Room, Container, Item, Member } from "@shared/schema";

const API_BASE = "/api";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// Locations
export const api = {
  locations: {
    list: () => fetchAPI<Location[]>("/locations"),
    get: (id: string) => fetchAPI<Location>(`/locations/${id}`),
    create: (data: Omit<Location, "id" | "created_at" | "user_id">) =>
      fetchAPI<Location>("/locations", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Location>) =>
      fetchAPI<Location>(`/locations/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    sync: (data: { id: string; name: string; address?: string; notes?: string }) =>
      fetchAPI<Location>("/locations/sync", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      fetchAPI<void>(`/locations/${id}`, { method: "DELETE" }),
  },

  rooms: {
    listAll: () => fetchAPI<Room[]>("/rooms"),
    list: (locationId: string) => fetchAPI<Room[]>(`/locations/${locationId}/rooms`),
    get: (id: string) => fetchAPI<Room>(`/rooms/${id}`),
    create: (data: Omit<Room, "id" | "created_at">) =>
      fetchAPI<Room>("/rooms", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Room>) =>
      fetchAPI<Room>(`/rooms/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    sync: (data: { id: string; location_id: string; name: string; description?: string; sort_order?: number }) =>
      fetchAPI<Room>("/rooms/sync", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: string) => fetchAPI<void>(`/rooms/${id}`, { method: "DELETE" }),
  },

  containers: {
    listAll: () => fetchAPI<Container[]>("/containers"),
    list: (roomId: string) => fetchAPI<Container[]>(`/rooms/${roomId}/containers`),
    get: (id: string) => fetchAPI<Container>(`/containers/${id}`),
    create: (data: Omit<Container, "id" | "created_at" | "item_count">) =>
      fetchAPI<Container>("/containers", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Container>) =>
      fetchAPI<Container>(`/containers/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    sync: (data: { id: string; room_id: string; name: string; container_type?: string; label_text?: string; color?: string; size?: string; notes?: string }) =>
      fetchAPI<Container>("/containers/sync", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    delete: (id: string) => fetchAPI<void>(`/containers/${id}`, { method: "DELETE" }),
  },

  items: {
    listAll: () => fetchAPI<Item[]>("/items"),
    list: (containerId: string) => fetchAPI<Item[]>(`/containers/${containerId}/items`),
    get: (id: string) => fetchAPI<Item>(`/items/${id}`),
    create: (data: Omit<Item, "id" | "created_at" | "last_accessed">) =>
      fetchAPI<Item>("/items", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Item>) =>
      fetchAPI<Item>(`/items/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) => fetchAPI<void>(`/items/${id}`, { method: "DELETE" }),
    search: (query: string) => fetchAPI<Item[]>(`/items/search?q=${encodeURIComponent(query)}`),
  },

  members: {
    list: () => fetchAPI<Member[]>("/members"),
    create: (data: Omit<Member, "id" | "created_at" | "user_id">) =>
      fetchAPI<Member>("/members", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Member>) =>
      fetchAPI<Member>(`/members/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) => fetchAPI<void>(`/members/${id}`, { method: "DELETE" }),
  },

  ai: {
    analyzeImage: (imageBase64: string) =>
      fetchAPI<{
        name: string;
        description: string;
        category: string;
        subcategory?: string;
        tags: string[];
        attributes: Record<string, any>;
        confidence: number;
      }>("/ai/analyze-image", {
        method: "POST",
        body: JSON.stringify({ image: imageBase64 }),
      }),
  },

  credits: {
    get: () => fetchAPI<{ credits: number }>("/credits"),
    packages: () => fetchAPI<Array<{ id: string; amount: number; credits: number; label: string }>>("/credits/packages"),
    check: () => fetchAPI<{ hasCredits: boolean; credits: number; required: number }>("/credits/check", { method: "POST" }),
    deduct: (amount?: number) => fetchAPI<{ success: boolean; credits: number }>("/credits/deduct", {
      method: "POST",
      body: JSON.stringify({ amount }),
    }),
    claimTest: () => fetchAPI<{ success: boolean; credits: number }>("/credits/claim-test", {
      method: "POST",
    }),
  },

  payments: {
    createCheckout: (packageId: string) => fetchAPI<{ url: string }>("/payments/create-checkout", {
      method: "POST",
      body: JSON.stringify({ packageId }),
    }),
  },
};
