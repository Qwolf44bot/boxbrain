import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  credits: integer("credits").notNull().default(0),
  stripe_customer_id: text("stripe_customer_id"),
  test_credits_claimed: boolean("test_credits_claimed").notNull().default(false),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  credits: true,
  stripe_customer_id: true,
  test_credits_claimed: true,
  created_at: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Locations table
export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  address: text("address"),
  notes: text("notes"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
  created_at: true,
});

export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type Location = typeof locations.$inferSelect;

// Rooms table
export const rooms = pgTable("rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  location_id: varchar("location_id").notNull().references(() => locations.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  sort_order: integer("sort_order").notNull().default(0),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  created_at: true,
});

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;

// Containers table
export const containers = pgTable("containers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  room_id: varchar("room_id").notNull().references(() => rooms.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  label_text: text("label_text"),
  container_type: text("container_type").notNull().default("box"), // bin, box, shelf, drawer, cabinet, closet, other
  color: text("color"),
  size: text("size"),
  qr_code: text("qr_code"),
  image_url: text("image_url"),
  notes: text("notes"),
  item_count: integer("item_count").notNull().default(0),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertContainerSchema = createInsertSchema(containers).omit({
  id: true,
  created_at: true,
  item_count: true,
});

export type InsertContainer = z.infer<typeof insertContainerSchema>;
export type Container = typeof containers.$inferSelect;

// Members table
export const members = pgTable("members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  relationship: text("relationship").notNull(),
  birth_date: text("birth_date"),
  avatar_color: text("avatar_color").notNull(),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertMemberSchema = createInsertSchema(members).omit({
  id: true,
  created_at: true,
});

export type InsertMember = z.infer<typeof insertMemberSchema>;
export type Member = typeof members.$inferSelect;

// Items table
export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  container_id: varchar("container_id").notNull().references(() => containers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  brand: text("brand"),
  color: text("color"),
  
  // JSONB for flexible attributes
  attributes: jsonb("attributes").default({}),
  
  // Enhanced fields
  member_ids: text("member_ids").array().default([]),
  personal_notes: text("personal_notes"),
  age_range: text("age_range"), // baby, toddler, child, teen, adult, all-ages
  seasonal_tags: text("seasonal_tags").array().default([]),
  
  // Business mode fields
  current_stock: integer("current_stock"),
  reorder_threshold: integer("reorder_threshold"),
  is_consumable: boolean("is_consumable").default(false),
  
  // AI and media
  image_url: text("image_url"),
  thumbnail_url: text("thumbnail_url"),
  ai_tags: text("ai_tags").array().default([]),
  ai_confidence: integer("ai_confidence"), // Store as percentage (0-100)
  
  quantity: integer("quantity").notNull().default(1),
  last_accessed: timestamp("last_accessed").notNull().defaultNow(),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  created_at: true,
  last_accessed: true,
});

export type InsertItem = z.infer<typeof insertItemSchema>;
export type Item = typeof items.$inferSelect;

// Password Reset Tokens table
export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  user_id: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expires_at: timestamp("expires_at").notNull(),
  used: boolean("used").notNull().default(false),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
