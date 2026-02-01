import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';

// Types based on the Spec
export type ContainerType = 'bin' | 'box' | 'shelf' | 'drawer' | 'cabinet' | 'closet' | 'other';

export interface Location {
  id: string;
  user_id: string;
  name: string;
  address?: string;
  notes?: string;
  created_at: string;
}

export interface Room {
  id: string;
  location_id: string;
  name: string;
  description?: string;
  sort_order: number;
  created_at: string;
}

export interface Container {
  id: string;
  room_id: string;
  name: string;
  label_text?: string;
  container_type: ContainerType;
  color?: string;
  size?: string;
  qr_code?: string;
  image_url?: string;
  notes?: string;
  item_count: number;
  created_at: string;
}

export interface Member {
  id: string;
  name: string;
  relationship: string;
  birth_date?: string;
  avatar_color: string;
}

export interface ItemAttributes {
  color?: string;
  size?: string;
  brand?: string;
  material?: string;
  condition?: 'new' | 'good' | 'fair' | 'worn';
}

export interface Item {
  id: string;
  container_id: string;
  name: string;
  description: string;
  category: string;
  subcategory?: string;
  attributes: ItemAttributes;
  
  // New Enhanced Fields
  member_ids: string[];
  personal_notes?: string;
  age_range?: 'baby' | 'toddler' | 'child' | 'teen' | 'adult' | 'all-ages';
  seasonal_tags: string[];
  
  // Business Mode
  current_stock?: number;
  reorder_threshold?: number;
  is_consumable?: boolean;

  image_url?: string;
  thumbnail_url?: string;
  ai_tags: string[];
  ai_confidence?: number;
  quantity: number;
  last_accessed: string;
  created_at: string;
}

interface User {
  id: string;
  email: string;
  name: string;
}

interface InventoryState {
  user: User | null;
  locations: Location[];
  rooms: Room[];
  containers: Container[];
  items: Item[];
  members: Member[];
  _hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  
  // Auth Actions (Mock)
  login: (email: string) => void;
  logout: () => void;

  // CRUD Actions
  addLocation: (location: Omit<Location, 'id' | 'created_at' | 'user_id'>) => void;
  addRoom: (room: Omit<Room, 'id' | 'created_at'>) => void;
  addRoomFromAPI: (room: Room) => void;
  updateRoom: (id: string, updates: Partial<Room>) => void;
  deleteRoom: (id: string) => void;
  addContainer: (container: Omit<Container, 'id' | 'created_at' | 'item_count'>) => void;
  addContainerFromAPI: (container: Container) => void;
  updateContainer: (id: string, updates: Partial<Container>) => void;
  deleteContainer: (id: string) => void;
  addItem: (item: Omit<Item, 'id' | 'created_at' | 'last_accessed'>) => void;
  addMember: (member: Omit<Member, 'id'>) => void;
  
  deleteItem: (id: string) => void;
  
  // Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Init mock data
  initMockData: (images: Record<string, string>) => void;
}

export const useInventoryStore = create<InventoryState>()(
  persist(
    (set, get) => ({
      user: null, // Start logged out
      locations: [],
      rooms: [],
      containers: [],
      items: [],
      members: [],
      searchQuery: '',
      _hasHydrated: false,
      setHasHydrated: (hydrated) => set({ _hasHydrated: hydrated }),

      login: (email) => set({ user: { id: 'user-123', email, name: email.split('@')[0] } }),
      logout: () => set({ user: null }),
      
      setSearchQuery: (query) => set({ searchQuery: query }),
      
      addLocation: (location) => set((state) => ({ 
        locations: [...state.locations, { 
          ...location, 
          id: uuidv4(), 
          user_id: state.user?.id || 'anon',
          created_at: new Date().toISOString() 
        }] 
      })),
      
      addRoom: (room) => set((state) => ({ 
        rooms: [...state.rooms, { 
          ...room, 
          id: uuidv4(), 
          created_at: new Date().toISOString() 
        }] 
      })),

      addRoomFromAPI: (room) => set((state) => ({
        rooms: [...state.rooms, room]
      })),

      updateRoom: (id, updates) => set((state) => ({
        rooms: state.rooms.map(r => r.id === id ? { ...r, ...updates } : r)
      })),

      deleteRoom: (id) => set((state) => ({
        rooms: state.rooms.filter(r => r.id !== id),
        containers: state.containers.filter(c => {
          const roomContainers = state.rooms.find(r => r.id === id);
          return c.room_id !== id;
        }),
        items: state.items.filter(i => {
          const containerIds = state.containers.filter(c => c.room_id === id).map(c => c.id);
          return !containerIds.includes(i.container_id);
        })
      })),
      
      addContainer: (container) => set((state) => ({ 
        containers: [...state.containers, { 
          ...container, 
          id: uuidv4(), 
          item_count: 0,
          created_at: new Date().toISOString() 
        }] 
      })),

      addContainerFromAPI: (container) => set((state) => ({
        containers: [...state.containers, container]
      })),

      updateContainer: (id, updates) => set((state) => ({
        containers: state.containers.map(c => c.id === id ? { ...c, ...updates } : c)
      })),

      deleteContainer: (id) => set((state) => ({
        containers: state.containers.filter(c => c.id !== id),
        items: state.items.filter(i => i.container_id !== id)
      })),
      
      addItem: (item) => set((state) => {
        // Update container count
        const updatedContainers = state.containers.map(c => 
          c.id === item.container_id ? { ...c, item_count: c.item_count + 1 } : c
        );

        return { 
          containers: updatedContainers,
          items: [...state.items, { 
            ...item, 
            id: uuidv4(), 
            last_accessed: new Date().toISOString(),
            created_at: new Date().toISOString() 
          }] 
        };
      }),

      addMember: (member) => set((state) => ({
        members: [...state.members, { ...member, id: uuidv4() }]
      })),
      
      deleteItem: (id) => set((state) => ({
        items: state.items.filter((item) => item.id !== id)
      })),
      
      initMockData: (images) => {
        if (get().locations.length > 0) return; // Already initialized
        
        const locId = uuidv4();
        const basementId = uuidv4();
        const garageId = uuidv4();
        const bin1Id = uuidv4();
        const bin2Id = uuidv4();
        const shelfId = uuidv4();
        
        const member1Id = uuidv4(); // Emma
        const member2Id = uuidv4(); // Jake
        
        set({
          user: { id: 'mock-user', email: 'demo@vault.ai', name: 'Demo User' },
          
          members: [
            { id: member1Id, name: 'Emma', relationship: 'Daughter', birth_date: '2020-05-15', avatar_color: 'bg-pink-500' },
            { id: member2Id, name: 'Jake', relationship: 'Son', birth_date: '2018-08-20', avatar_color: 'bg-blue-500' },
            { id: uuidv4(), name: 'Mom', relationship: 'Spouse', avatar_color: 'bg-purple-500' },
            { id: uuidv4(), name: 'Dad', relationship: 'Self', avatar_color: 'bg-green-500' }
          ],

          locations: [
            { id: locId, user_id: 'mock-user', name: 'Main House', address: '123 Maple St', created_at: new Date().toISOString() }
          ],
          rooms: [
            { id: basementId, location_id: locId, name: 'Basement', description: 'Storage area', sort_order: 1, created_at: new Date().toISOString() },
            { id: garageId, location_id: locId, name: 'Garage', description: 'Tools and outdoor', sort_order: 2, created_at: new Date().toISOString() }
          ],
          containers: [
            { id: bin1Id, room_id: basementId, name: 'Winter Clothes - Kids', label_text: 'Kids Winter', container_type: 'bin', color: 'blue', item_count: 1, created_at: new Date().toISOString() },
            { id: bin2Id, room_id: basementId, name: 'Holiday Decor', label_text: 'Xmas', container_type: 'box', color: 'red', item_count: 1, created_at: new Date().toISOString() },
            { id: shelfId, room_id: garageId, name: 'Power Tools', label_text: 'Workbench Top', container_type: 'shelf', item_count: 2, created_at: new Date().toISOString() }
          ],
          items: [
            {
              id: uuidv4(),
              container_id: bin1Id,
              name: 'North Face Winter Gloves',
              description: 'Kids size small, blue and black, synthetic material.',
              category: 'Clothing',
              subcategory: 'Gloves',
              attributes: { color: 'Blue/Black', size: 'S', brand: 'North Face', condition: 'good' },
              member_ids: [member1Id, member2Id],
              age_range: 'child',
              seasonal_tags: ['winter'],
              ai_tags: ['winter', 'kids', 'gloves', 'clothes', 'north face'],
              ai_confidence: 0.95,
              image_url: images.gloves,
              quantity: 1,
              last_accessed: new Date().toISOString(),
              created_at: new Date().toISOString()
            },
            {
              id: uuidv4(),
              container_id: bin2Id,
              name: 'LED String Lights',
              description: 'Warm white, 50ft strand. Outdoor rated.',
              category: 'Decorations',
              subcategory: 'Lights',
              attributes: { color: 'Warm White', condition: 'good' },
              member_ids: [],
              age_range: 'all-ages',
              seasonal_tags: ['christmas', 'winter'],
              ai_tags: ['christmas', 'lights', 'holiday', 'led'],
              ai_confidence: 0.88,
              image_url: images.xmas,
              quantity: 3,
              last_accessed: new Date().toISOString(),
              created_at: new Date().toISOString()
            },
            {
              id: uuidv4(),
              container_id: shelfId,
              name: 'DeWalt Cordless Drill',
              description: '20V Max XR Brushless Drill/Driver. Includes battery.',
              category: 'Tools',
              subcategory: 'Power Tools',
              attributes: { brand: 'DeWalt', color: 'Yellow/Black', condition: 'good' },
              member_ids: [],
              age_range: 'adult',
              seasonal_tags: [],
              ai_tags: ['tools', 'drill', 'dewalt', 'power tools'],
              ai_confidence: 0.98,
              image_url: images.drill,
              quantity: 1,
              last_accessed: new Date().toISOString(),
              created_at: new Date().toISOString()
            },
             {
              id: uuidv4(),
              container_id: shelfId,
              name: 'Camping Tent',
              description: '2-person dome tent, green.',
              category: 'Sports',
              subcategory: 'Camping',
              attributes: { color: 'Green', size: '2-person', brand: 'Coleman', condition: 'good' },
              member_ids: [],
              age_range: 'all-ages',
              seasonal_tags: ['summer'],
              ai_tags: ['camping', 'outdoor', 'tent'],
              ai_confidence: 0.92,
              image_url: images.camping,
              quantity: 1,
              last_accessed: new Date().toISOString(),
              created_at: new Date().toISOString()
            }
          ]
        });
      }
    }),
    {
      name: 'vault-ai-storage',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);