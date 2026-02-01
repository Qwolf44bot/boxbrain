import { db } from "./db";
import { eq, desc, sql, and, ilike, or, inArray } from "drizzle-orm";
import {
  type User,
  type InsertUser,
  type Location,
  type InsertLocation,
  type Room,
  type InsertRoom,
  type Container,
  type InsertContainer,
  type Item,
  type InsertItem,
  type Member,
  type InsertMember,
  type PasswordResetToken,
  users,
  locations,
  rooms,
  containers,
  items,
  members,
  passwordResetTokens,
} from "@shared/schema";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserCredits(id: string, credits: number): Promise<User | undefined>;
  deductCredits(id: string, amount: number): Promise<{ success: boolean; user?: User }>;
  claimTestCredits(id: string, amount: number): Promise<User | undefined>;
  updateStripeCustomerId(id: string, stripeCustomerId: string): Promise<User | undefined>;

  // Location operations
  getLocationsByUserId(userId: string): Promise<Location[]>;
  getLocation(id: string): Promise<Location | undefined>;
  createLocation(location: InsertLocation): Promise<Location>;
  updateLocation(id: string, location: Partial<InsertLocation>): Promise<Location | undefined>;
  upsertLocation(location: InsertLocation & { id: string }): Promise<Location>;
  deleteLocation(id: string): Promise<void>;

  // Room operations
  getRoomsByLocationId(locationId: string): Promise<Room[]>;
  getRoom(id: string): Promise<Room | undefined>;
  createRoom(room: InsertRoom): Promise<Room>;
  updateRoom(id: string, room: Partial<InsertRoom>): Promise<Room | undefined>;
  upsertRoom(room: InsertRoom & { id: string }): Promise<Room>;
  deleteRoom(id: string): Promise<void>;

  // Container operations
  getContainersByRoomId(roomId: string): Promise<Container[]>;
  getContainer(id: string): Promise<Container | undefined>;
  createContainer(container: InsertContainer): Promise<Container>;
  updateContainer(id: string, container: Partial<InsertContainer>): Promise<Container | undefined>;
  upsertContainer(container: InsertContainer & { id: string }): Promise<Container>;
  deleteContainer(id: string): Promise<void>;

  // Item operations
  getItemsByContainerId(containerId: string): Promise<Item[]>;
  getItem(id: string): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  updateItem(id: string, item: Partial<InsertItem>): Promise<Item | undefined>;
  deleteItem(id: string): Promise<void>;
  searchItems(userId: string, query: string): Promise<Item[]>;

  // Member operations
  getMembersByUserId(userId: string): Promise<Member[]>;
  getMember(id: string): Promise<Member | undefined>;
  createMember(member: InsertMember): Promise<Member>;
  updateMember(id: string, member: Partial<InsertMember>): Promise<Member | undefined>;
  deleteMember(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username));
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email));
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserCredits(id: string, credits: number): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ credits })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  async deductCredits(id: string, amount: number): Promise<{ success: boolean; user?: User }> {
    const result = await db
      .update(users)
      .set({ credits: sql`${users.credits} - ${amount}` })
      .where(and(eq(users.id, id), sql`${users.credits} >= ${amount}`))
      .returning();
    
    if (result.length === 0) {
      return { success: false };
    }
    return { success: true, user: result[0] };
  }

  async claimTestCredits(id: string, amount: number): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ 
        credits: sql`${users.credits} + ${amount}`,
        test_credits_claimed: true
      })
      .where(and(eq(users.id, id), eq(users.test_credits_claimed, false)))
      .returning();
    return result[0];
  }

  async updateStripeCustomerId(id: string, stripeCustomerId: string): Promise<User | undefined> {
    const result = await db
      .update(users)
      .set({ stripe_customer_id: stripeCustomerId })
      .where(eq(users.id, id))
      .returning();
    return result[0];
  }

  // Location operations
  async getLocationsByUserId(userId: string): Promise<Location[]> {
    return await db
      .select()
      .from(locations)
      .where(eq(locations.user_id, userId))
      .orderBy(desc(locations.created_at));
  }

  async getLocation(id: string): Promise<Location | undefined> {
    const result = await db.select().from(locations).where(eq(locations.id, id));
    return result[0];
  }

  async createLocation(location: InsertLocation): Promise<Location> {
    const result = await db.insert(locations).values(location).returning();
    return result[0];
  }

  async updateLocation(id: string, locationUpdate: Partial<InsertLocation>): Promise<Location | undefined> {
    const result = await db
      .update(locations)
      .set(locationUpdate)
      .where(eq(locations.id, id))
      .returning();
    return result[0];
  }

  async upsertLocation(location: InsertLocation & { id: string }): Promise<Location> {
    const existing = await this.getLocation(location.id);
    if (existing) {
      // Update existing record to ensure consistency
      const result = await db
        .update(locations)
        .set({
          name: location.name,
          address: location.address,
          notes: location.notes,
          user_id: location.user_id,
        })
        .where(eq(locations.id, location.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(locations).values(location).returning();
    return result[0];
  }

  async deleteLocation(id: string): Promise<void> {
    await db.delete(locations).where(eq(locations.id, id));
  }

  // Room operations
  async getAllRooms(userId: string): Promise<Room[]> {
    const userLocations = await this.getLocationsByUserId(userId);
    const locationIds = userLocations.map(l => l.id);
    if (locationIds.length === 0) return [];
    return await db
      .select()
      .from(rooms)
      .where(inArray(rooms.location_id, locationIds))
      .orderBy(desc(rooms.created_at));
  }

  async getRoomsByLocationId(locationId: string): Promise<Room[]> {
    return await db
      .select()
      .from(rooms)
      .where(eq(rooms.location_id, locationId))
      .orderBy(rooms.sort_order, desc(rooms.created_at));
  }

  async getRoom(id: string): Promise<Room | undefined> {
    const result = await db.select().from(rooms).where(eq(rooms.id, id));
    return result[0];
  }

  async createRoom(room: InsertRoom): Promise<Room> {
    const result = await db.insert(rooms).values(room).returning();
    return result[0];
  }

  async updateRoom(id: string, roomUpdate: Partial<InsertRoom>): Promise<Room | undefined> {
    const result = await db
      .update(rooms)
      .set(roomUpdate)
      .where(eq(rooms.id, id))
      .returning();
    return result[0];
  }

  async upsertRoom(room: InsertRoom & { id: string }): Promise<Room> {
    const existing = await this.getRoom(room.id);
    if (existing) {
      // Update existing record to ensure consistency
      const result = await db
        .update(rooms)
        .set({
          location_id: room.location_id,
          name: room.name,
          description: room.description,
          sort_order: room.sort_order,
        })
        .where(eq(rooms.id, room.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(rooms).values(room).returning();
    return result[0];
  }

  async deleteRoom(id: string): Promise<void> {
    await db.delete(rooms).where(eq(rooms.id, id));
  }

  // Container operations
  async getAllContainers(userId: string): Promise<Container[]> {
    const allRooms = await this.getAllRooms(userId);
    const roomIds = allRooms.map(r => r.id);
    if (roomIds.length === 0) return [];
    return await db
      .select()
      .from(containers)
      .where(inArray(containers.room_id, roomIds))
      .orderBy(desc(containers.created_at));
  }

  async getContainersByRoomId(roomId: string): Promise<Container[]> {
    return await db
      .select()
      .from(containers)
      .where(eq(containers.room_id, roomId))
      .orderBy(desc(containers.created_at));
  }

  async getContainer(id: string): Promise<Container | undefined> {
    const result = await db.select().from(containers).where(eq(containers.id, id));
    return result[0];
  }

  async createContainer(container: InsertContainer): Promise<Container> {
    const result = await db.insert(containers).values(container).returning();
    return result[0];
  }

  async updateContainer(id: string, containerUpdate: Partial<InsertContainer>): Promise<Container | undefined> {
    const result = await db
      .update(containers)
      .set(containerUpdate)
      .where(eq(containers.id, id))
      .returning();
    return result[0];
  }

  async upsertContainer(container: InsertContainer & { id: string }): Promise<Container> {
    const existing = await this.getContainer(container.id);
    if (existing) {
      // Update existing record to ensure consistency
      const result = await db
        .update(containers)
        .set({
          room_id: container.room_id,
          name: container.name,
          container_type: container.container_type,
          label_text: container.label_text,
          color: container.color,
          size: container.size,
          notes: container.notes,
          qr_code: container.qr_code,
          image_url: container.image_url,
        })
        .where(eq(containers.id, container.id))
        .returning();
      return result[0];
    }
    const result = await db.insert(containers).values(container).returning();
    return result[0];
  }

  async deleteContainer(id: string): Promise<void> {
    await db.delete(containers).where(eq(containers.id, id));
  }

  // Item operations
  async getAllItems(userId: string): Promise<Item[]> {
    const allContainers = await this.getAllContainers(userId);
    const containerIds = allContainers.map(c => c.id);
    if (containerIds.length === 0) return [];
    return await db
      .select()
      .from(items)
      .where(inArray(items.container_id, containerIds))
      .orderBy(desc(items.created_at));
  }

  async getItemsByContainerId(containerId: string): Promise<Item[]> {
    return await db
      .select()
      .from(items)
      .where(eq(items.container_id, containerId))
      .orderBy(desc(items.created_at));
  }

  async getItem(id: string): Promise<Item | undefined> {
    const result = await db.select().from(items).where(eq(items.id, id));
    return result[0];
  }

  async createItem(item: InsertItem): Promise<Item> {
    // Create item and increment container count in a transaction
    const result = await db.transaction(async (tx: any) => {
      const newItem = await tx.insert(items).values(item).returning();
      
      await tx
        .update(containers)
        .set({ item_count: sql`${containers.item_count} + 1` })
        .where(eq(containers.id, item.container_id));
      
      return newItem[0];
    });
    
    return result;
  }

  async updateItem(id: string, itemUpdate: Partial<InsertItem>): Promise<Item | undefined> {
    const result = await db
      .update(items)
      .set({ ...itemUpdate, last_accessed: new Date() })
      .where(eq(items.id, id))
      .returning();
    return result[0];
  }

  async deleteItem(id: string): Promise<void> {
    // Delete item and decrement container count in a transaction
    await db.transaction(async (tx: any) => {
      const item = await tx.select().from(items).where(eq(items.id, id));
      if (item[0]) {
        await tx.delete(items).where(eq(items.id, id));
        
        await tx
          .update(containers)
          .set({ item_count: sql`GREATEST(0, ${containers.item_count} - 1)` })
          .where(eq(containers.id, item[0].container_id));
      }
    });
  }

  async searchItems(userId: string, query: string): Promise<Item[]> {
    // Search items across all user's locations
    const pattern = `%${query}%`;
    
    return await db
      .select({
        id: items.id,
        container_id: items.container_id,
        name: items.name,
        description: items.description,
        category: items.category,
        subcategory: items.subcategory,
        brand: items.brand,
        color: items.color,
        attributes: items.attributes,
        member_ids: items.member_ids,
        personal_notes: items.personal_notes,
        age_range: items.age_range,
        seasonal_tags: items.seasonal_tags,
        current_stock: items.current_stock,
        reorder_threshold: items.reorder_threshold,
        is_consumable: items.is_consumable,
        image_url: items.image_url,
        thumbnail_url: items.thumbnail_url,
        ai_tags: items.ai_tags,
        ai_confidence: items.ai_confidence,
        quantity: items.quantity,
        last_accessed: items.last_accessed,
        created_at: items.created_at,
      })
      .from(items)
      .innerJoin(containers, eq(items.container_id, containers.id))
      .innerJoin(rooms, eq(containers.room_id, rooms.id))
      .innerJoin(locations, eq(rooms.location_id, locations.id))
      .where(
        and(
          eq(locations.user_id, userId),
          or(
            ilike(items.name, pattern),
            ilike(items.description, pattern),
            ilike(items.category, pattern)
          )
        )
      )
      .orderBy(desc(items.last_accessed));
  }

  // Member operations
  async getMembersByUserId(userId: string): Promise<Member[]> {
    return await db
      .select()
      .from(members)
      .where(eq(members.user_id, userId))
      .orderBy(members.name);
  }

  async getMember(id: string): Promise<Member | undefined> {
    const result = await db.select().from(members).where(eq(members.id, id));
    return result[0];
  }

  async createMember(member: InsertMember): Promise<Member> {
    const result = await db.insert(members).values(member).returning();
    return result[0];
  }

  async updateMember(id: string, member: Partial<InsertMember>): Promise<Member | undefined> {
    const result = await db.update(members).set(member).where(eq(members.id, id)).returning();
    return result[0];
  }

  async deleteMember(id: string): Promise<void> {
    await db.delete(members).where(eq(members.id, id));
  }

  // Password reset operations
  async createPasswordResetToken(userId: string, token: string, expiresAt: Date): Promise<PasswordResetToken> {
    const result = await db.insert(passwordResetTokens).values({
      user_id: userId,
      token,
      expires_at: expiresAt,
    }).returning();
    return result[0];
  }

  async getPasswordResetToken(token: string): Promise<PasswordResetToken | undefined> {
    const result = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token));
    return result[0];
  }

  async markPasswordResetTokenUsed(token: string): Promise<void> {
    await db.update(passwordResetTokens).set({ used: true }).where(eq(passwordResetTokens.token, token));
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<void> {
    await db.update(users).set({ password: hashedPassword }).where(eq(users.id, userId));
  }
}

export const storage = new DatabaseStorage();
