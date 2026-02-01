/**
 * Seed script for Box Brain demo data
 * Run with: npx tsx scripts/seed-demo.ts
 * 
 * Creates a demo account with realistic inventory data
 */

import { db } from "../server/db.js";
import { users, locations, rooms, containers, items, members } from "../shared/schema.js";
import bcrypt from "bcryptjs";

const DEMO_USER = {
  username: "demo",
  email: "demo@boxbrain.tech",
  password: "demo123", // Will be hashed
  name: "Demo User",
};

async function seed() {
  console.log("🧠 Seeding Box Brain demo data...\n");

  // Create demo user
  const hashedPassword = await bcrypt.hash(DEMO_USER.password, 10);
  
  const [user] = await db.insert(users).values({
    username: DEMO_USER.username,
    email: DEMO_USER.email,
    password: hashedPassword,
    name: DEMO_USER.name,
    credits: 50, // Give demo user some credits to play with
  }).onConflictDoNothing().returning();

  if (!user) {
    console.log("Demo user already exists, skipping...");
    process.exit(0);
  }

  console.log(`✅ Created demo user: ${user.username}`);

  // Create household members
  const memberData = [
    { user_id: user.id, name: "Me", relationship: "self", avatar_color: "#3b82f6" },
    { user_id: user.id, name: "Partner", relationship: "spouse", avatar_color: "#ec4899" },
    { user_id: user.id, name: "Emma", relationship: "daughter", birth_date: "2018-05-15", avatar_color: "#a855f7" },
    { user_id: user.id, name: "Jake", relationship: "son", birth_date: "2020-09-22", avatar_color: "#22c55e" },
  ];

  const createdMembers = await db.insert(members).values(memberData).returning();
  console.log(`✅ Created ${createdMembers.length} household members`);

  // Create location
  const [location] = await db.insert(locations).values({
    user_id: user.id,
    name: "Home",
    address: "123 Main Street, Denver, CO 80202",
    notes: "Primary residence",
  }).returning();

  console.log(`✅ Created location: ${location.name}`);

  // Create rooms
  const roomData = [
    { location_id: location.id, name: "Garage", description: "Two-car garage with storage shelves", sort_order: 1 },
    { location_id: location.id, name: "Basement", description: "Finished basement with storage area", sort_order: 2 },
    { location_id: location.id, name: "Master Closet", description: "Walk-in closet", sort_order: 3 },
    { location_id: location.id, name: "Kids Room", description: "Shared bedroom for Emma and Jake", sort_order: 4 },
    { location_id: location.id, name: "Kitchen Pantry", description: "Food and supplies storage", sort_order: 5 },
    { location_id: location.id, name: "Craft Room", description: "Art supplies and hobby materials", sort_order: 6 },
  ];

  const createdRooms = await db.insert(rooms).values(roomData).returning();
  const roomMap = Object.fromEntries(createdRooms.map(r => [r.name, r.id]));
  console.log(`✅ Created ${createdRooms.length} rooms`);

  // Create containers
  const containerData = [
    // Garage containers
    { room_id: roomMap["Garage"], name: "Holiday Decorations", container_type: "box", label_text: "XMAS-01", color: "red", size: "large" },
    { room_id: roomMap["Garage"], name: "Camping Gear", container_type: "bin", label_text: "CAMP-01", color: "green", size: "large" },
    { room_id: roomMap["Garage"], name: "Sports Equipment", container_type: "bin", label_text: "SPORT-01", color: "blue", size: "large" },
    { room_id: roomMap["Garage"], name: "Tools", container_type: "cabinet", color: "gray" },
    
    // Basement containers
    { room_id: roomMap["Basement"], name: "Winter Clothes", container_type: "bin", label_text: "WINTER-01", color: "blue", size: "large", notes: "Coats, ski gear, gloves" },
    { room_id: roomMap["Basement"], name: "Baby Items", container_type: "box", label_text: "BABY-01", color: "yellow", size: "medium", notes: "Saved for future use or donation" },
    { room_id: roomMap["Basement"], name: "Photo Albums", container_type: "box", label_text: "PHOTOS", color: "white", size: "medium" },
    { room_id: roomMap["Basement"], name: "Board Games", container_type: "shelf", notes: "Family game collection" },
    
    // Master Closet containers
    { room_id: roomMap["Master Closet"], name: "Shoe Rack", container_type: "shelf" },
    { room_id: roomMap["Master Closet"], name: "Accessories Drawer", container_type: "drawer" },
    
    // Kids Room containers
    { room_id: roomMap["Kids Room"], name: "Emma's Toy Bin", container_type: "bin", color: "purple", size: "medium" },
    { room_id: roomMap["Kids Room"], name: "Jake's Toy Bin", container_type: "bin", color: "green", size: "medium" },
    { room_id: roomMap["Kids Room"], name: "Book Shelf", container_type: "shelf" },
    { room_id: roomMap["Kids Room"], name: "Art Supplies", container_type: "bin", color: "rainbow", size: "small" },
    
    // Kitchen Pantry containers
    { room_id: roomMap["Kitchen Pantry"], name: "Dry Goods Shelf", container_type: "shelf" },
    { room_id: roomMap["Kitchen Pantry"], name: "Snack Drawer", container_type: "drawer" },
    { room_id: roomMap["Kitchen Pantry"], name: "Baking Supplies", container_type: "bin", size: "medium" },
    
    // Craft Room containers
    { room_id: roomMap["Craft Room"], name: "Fabric Bin", container_type: "bin", color: "pink", size: "large" },
    { room_id: roomMap["Craft Room"], name: "Paint Supplies", container_type: "box", size: "medium" },
    { room_id: roomMap["Craft Room"], name: "Yarn Basket", container_type: "other", notes: "Knitting and crochet supplies" },
  ];

  const createdContainers = await db.insert(containers).values(containerData).returning();
  const containerMap = Object.fromEntries(createdContainers.map(c => [c.name, c.id]));
  console.log(`✅ Created ${createdContainers.length} containers`);

  // Get member IDs for item assignments
  const emma = createdMembers.find(m => m.name === "Emma");
  const jake = createdMembers.find(m => m.name === "Jake");
  const partner = createdMembers.find(m => m.name === "Partner");

  // Create items
  const itemData = [
    // Holiday Decorations
    { container_id: containerMap["Holiday Decorations"], name: "Christmas Tree (Artificial)", category: "Holiday", subcategory: "Christmas", quantity: 1, ai_tags: ["7ft", "pre-lit", "pine"] },
    { container_id: containerMap["Holiday Decorations"], name: "String Lights", category: "Holiday", subcategory: "Christmas", quantity: 5, ai_tags: ["LED", "white", "outdoor"] },
    { container_id: containerMap["Holiday Decorations"], name: "Ornaments Box", category: "Holiday", subcategory: "Christmas", quantity: 1, ai_tags: ["glass", "handmade", "family heirlooms"] },
    { container_id: containerMap["Holiday Decorations"], name: "Wreath", category: "Holiday", subcategory: "Christmas", quantity: 2 },
    { container_id: containerMap["Holiday Decorations"], name: "Nativity Set", category: "Holiday", subcategory: "Christmas", quantity: 1 },
    
    // Camping Gear
    { container_id: containerMap["Camping Gear"], name: "4-Person Tent", category: "Outdoor", subcategory: "Camping", brand: "REI", quantity: 1, ai_tags: ["waterproof", "3-season"] },
    { container_id: containerMap["Camping Gear"], name: "Sleeping Bags", category: "Outdoor", subcategory: "Camping", quantity: 4, ai_tags: ["20°F rated", "mummy style"] },
    { container_id: containerMap["Camping Gear"], name: "Camp Stove", category: "Outdoor", subcategory: "Camping", brand: "Coleman", quantity: 1 },
    { container_id: containerMap["Camping Gear"], name: "Cooler", category: "Outdoor", subcategory: "Camping", brand: "YETI", color: "white", quantity: 1, ai_tags: ["65qt"] },
    { container_id: containerMap["Camping Gear"], name: "Camping Chairs", category: "Outdoor", subcategory: "Camping", quantity: 4 },
    { container_id: containerMap["Camping Gear"], name: "Lantern", category: "Outdoor", subcategory: "Camping", quantity: 2, ai_tags: ["LED", "rechargeable"] },
    
    // Sports Equipment
    { container_id: containerMap["Sports Equipment"], name: "Mountain Bike Helmet", category: "Sports", subcategory: "Cycling", brand: "Giro", quantity: 2 },
    { container_id: containerMap["Sports Equipment"], name: "Soccer Ball", category: "Sports", subcategory: "Soccer", quantity: 2, member_ids: [jake?.id, emma?.id].filter(Boolean) },
    { container_id: containerMap["Sports Equipment"], name: "Baseball Gloves", category: "Sports", subcategory: "Baseball", quantity: 3 },
    { container_id: containerMap["Sports Equipment"], name: "Tennis Rackets", category: "Sports", subcategory: "Tennis", quantity: 2 },
    { container_id: containerMap["Sports Equipment"], name: "Frisbee", category: "Sports", subcategory: "Outdoor Games", quantity: 3 },
    
    // Tools
    { container_id: containerMap["Tools"], name: "Cordless Drill", category: "Tools", brand: "DeWalt", quantity: 1, ai_tags: ["20V", "brushless"] },
    { container_id: containerMap["Tools"], name: "Socket Set", category: "Tools", brand: "Craftsman", quantity: 1, ai_tags: ["SAE and Metric", "200 piece"] },
    { container_id: containerMap["Tools"], name: "Hammer", category: "Tools", quantity: 2 },
    { container_id: containerMap["Tools"], name: "Screwdriver Set", category: "Tools", quantity: 1 },
    { container_id: containerMap["Tools"], name: "Tape Measure", category: "Tools", quantity: 3, ai_tags: ["25ft"] },
    { container_id: containerMap["Tools"], name: "Level", category: "Tools", quantity: 2 },
    
    // Winter Clothes
    { container_id: containerMap["Winter Clothes"], name: "Ski Jacket", category: "Clothing", subcategory: "Outerwear", quantity: 2, color: "black", seasonal_tags: ["winter"] },
    { container_id: containerMap["Winter Clothes"], name: "Snow Pants", category: "Clothing", subcategory: "Outerwear", quantity: 4, seasonal_tags: ["winter"] },
    { container_id: containerMap["Winter Clothes"], name: "Winter Gloves", category: "Clothing", subcategory: "Accessories", quantity: 6, seasonal_tags: ["winter"] },
    { container_id: containerMap["Winter Clothes"], name: "Ski Goggles", category: "Sports", subcategory: "Skiing", quantity: 4, seasonal_tags: ["winter"] },
    { container_id: containerMap["Winter Clothes"], name: "Wool Sweaters", category: "Clothing", subcategory: "Tops", quantity: 5, seasonal_tags: ["winter", "fall"] },
    
    // Baby Items
    { container_id: containerMap["Baby Items"], name: "Baby Clothes (0-3 months)", category: "Baby", subcategory: "Clothing", quantity: 20, age_range: "baby", notes: "Onesies, sleepers, outfits" },
    { container_id: containerMap["Baby Items"], name: "Baby Bouncer", category: "Baby", subcategory: "Gear", brand: "Fisher-Price", quantity: 1, age_range: "baby" },
    { container_id: containerMap["Baby Items"], name: "Baby Monitor", category: "Baby", subcategory: "Electronics", quantity: 1, age_range: "baby" },
    { container_id: containerMap["Baby Items"], name: "Swaddle Blankets", category: "Baby", subcategory: "Bedding", quantity: 8, age_range: "baby" },
    
    // Photo Albums
    { container_id: containerMap["Photo Albums"], name: "Wedding Album", category: "Memories", quantity: 1, personal_notes: "Our wedding day 2015" },
    { container_id: containerMap["Photo Albums"], name: "Family Vacation Albums", category: "Memories", quantity: 4 },
    { container_id: containerMap["Photo Albums"], name: "Kids First Year Albums", category: "Memories", quantity: 2 },
    
    // Board Games
    { container_id: containerMap["Board Games"], name: "Ticket to Ride", category: "Games", subcategory: "Board Games", quantity: 1, ai_tags: ["family", "strategy"] },
    { container_id: containerMap["Board Games"], name: "Settlers of Catan", category: "Games", subcategory: "Board Games", quantity: 1 },
    { container_id: containerMap["Board Games"], name: "Monopoly", category: "Games", subcategory: "Board Games", quantity: 1 },
    { container_id: containerMap["Board Games"], name: "Uno", category: "Games", subcategory: "Card Games", quantity: 2 },
    { container_id: containerMap["Board Games"], name: "Jenga", category: "Games", subcategory: "Party Games", quantity: 1 },
    { container_id: containerMap["Board Games"], name: "Codenames", category: "Games", subcategory: "Party Games", quantity: 1 },
    
    // Emma's Toy Bin
    { container_id: containerMap["Emma's Toy Bin"], name: "Barbie Dolls", category: "Toys", subcategory: "Dolls", quantity: 8, member_ids: [emma?.id].filter(Boolean), age_range: "child" },
    { container_id: containerMap["Emma's Toy Bin"], name: "LEGO Friends Set", category: "Toys", subcategory: "Building", brand: "LEGO", quantity: 3, member_ids: [emma?.id].filter(Boolean) },
    { container_id: containerMap["Emma's Toy Bin"], name: "Art Kit", category: "Toys", subcategory: "Creative", quantity: 1, member_ids: [emma?.id].filter(Boolean) },
    
    // Jake's Toy Bin
    { container_id: containerMap["Jake's Toy Bin"], name: "Hot Wheels Cars", category: "Toys", subcategory: "Vehicles", quantity: 25, member_ids: [jake?.id].filter(Boolean), age_range: "child" },
    { container_id: containerMap["Jake's Toy Bin"], name: "Dinosaur Figures", category: "Toys", subcategory: "Figures", quantity: 12, member_ids: [jake?.id].filter(Boolean) },
    { container_id: containerMap["Jake's Toy Bin"], name: "LEGO Duplo Set", category: "Toys", subcategory: "Building", brand: "LEGO", quantity: 2, member_ids: [jake?.id].filter(Boolean), age_range: "toddler" },
    
    // Book Shelf
    { container_id: containerMap["Book Shelf"], name: "Harry Potter Collection", category: "Books", subcategory: "Fiction", quantity: 7 },
    { container_id: containerMap["Book Shelf"], name: "Children's Picture Books", category: "Books", subcategory: "Children", quantity: 30, member_ids: [emma?.id, jake?.id].filter(Boolean) },
    { container_id: containerMap["Book Shelf"], name: "Chapter Books", category: "Books", subcategory: "Children", quantity: 15, member_ids: [emma?.id].filter(Boolean) },
    
    // Art Supplies
    { container_id: containerMap["Art Supplies"], name: "Crayons", category: "Art", subcategory: "Drawing", brand: "Crayola", quantity: 3 },
    { container_id: containerMap["Art Supplies"], name: "Colored Pencils", category: "Art", subcategory: "Drawing", quantity: 2 },
    { container_id: containerMap["Art Supplies"], name: "Construction Paper", category: "Art", subcategory: "Paper", quantity: 5 },
    { container_id: containerMap["Art Supplies"], name: "Glue Sticks", category: "Art", subcategory: "Adhesives", quantity: 10 },
    { container_id: containerMap["Art Supplies"], name: "Safety Scissors", category: "Art", subcategory: "Tools", quantity: 4 },
    
    // Dry Goods Shelf
    { container_id: containerMap["Dry Goods Shelf"], name: "Rice", category: "Food", subcategory: "Grains", quantity: 3, is_consumable: true, current_stock: 3, reorder_threshold: 1 },
    { container_id: containerMap["Dry Goods Shelf"], name: "Pasta", category: "Food", subcategory: "Grains", quantity: 8, is_consumable: true, current_stock: 8, reorder_threshold: 2 },
    { container_id: containerMap["Dry Goods Shelf"], name: "Canned Beans", category: "Food", subcategory: "Canned Goods", quantity: 12, is_consumable: true, current_stock: 12, reorder_threshold: 4 },
    { container_id: containerMap["Dry Goods Shelf"], name: "Cereal", category: "Food", subcategory: "Breakfast", quantity: 4, is_consumable: true, current_stock: 4, reorder_threshold: 2 },
    
    // Snack Drawer
    { container_id: containerMap["Snack Drawer"], name: "Granola Bars", category: "Food", subcategory: "Snacks", quantity: 24, is_consumable: true, current_stock: 24, reorder_threshold: 6 },
    { container_id: containerMap["Snack Drawer"], name: "Crackers", category: "Food", subcategory: "Snacks", quantity: 3, is_consumable: true },
    { container_id: containerMap["Snack Drawer"], name: "Fruit Snacks", category: "Food", subcategory: "Snacks", quantity: 40, is_consumable: true, member_ids: [emma?.id, jake?.id].filter(Boolean) },
    
    // Baking Supplies
    { container_id: containerMap["Baking Supplies"], name: "All-Purpose Flour", category: "Food", subcategory: "Baking", quantity: 2, is_consumable: true, ai_tags: ["5lb bags"] },
    { container_id: containerMap["Baking Supplies"], name: "Sugar", category: "Food", subcategory: "Baking", quantity: 2, is_consumable: true },
    { container_id: containerMap["Baking Supplies"], name: "Baking Powder", category: "Food", subcategory: "Baking", quantity: 1, is_consumable: true },
    { container_id: containerMap["Baking Supplies"], name: "Vanilla Extract", category: "Food", subcategory: "Baking", quantity: 2, is_consumable: true },
    { container_id: containerMap["Baking Supplies"], name: "Chocolate Chips", category: "Food", subcategory: "Baking", quantity: 3, is_consumable: true },
    
    // Fabric Bin
    { container_id: containerMap["Fabric Bin"], name: "Cotton Fabric Remnants", category: "Crafts", subcategory: "Fabric", quantity: 15, ai_tags: ["various colors", "quilting cotton"] },
    { container_id: containerMap["Fabric Bin"], name: "Felt Sheets", category: "Crafts", subcategory: "Fabric", quantity: 20 },
    { container_id: containerMap["Fabric Bin"], name: "Fleece Fabric", category: "Crafts", subcategory: "Fabric", quantity: 5, ai_tags: ["blanket projects"] },
    
    // Paint Supplies
    { container_id: containerMap["Paint Supplies"], name: "Acrylic Paint Set", category: "Art", subcategory: "Paint", quantity: 2, ai_tags: ["24 colors"] },
    { container_id: containerMap["Paint Supplies"], name: "Paint Brushes", category: "Art", subcategory: "Tools", quantity: 15 },
    { container_id: containerMap["Paint Supplies"], name: "Canvas Panels", category: "Art", subcategory: "Surfaces", quantity: 10, ai_tags: ["8x10 inches"] },
    { container_id: containerMap["Paint Supplies"], name: "Palette", category: "Art", subcategory: "Tools", quantity: 2 },
    
    // Yarn Basket
    { container_id: containerMap["Yarn Basket"], name: "Worsted Weight Yarn", category: "Crafts", subcategory: "Yarn", quantity: 12, ai_tags: ["various colors", "acrylic"] },
    { container_id: containerMap["Yarn Basket"], name: "Knitting Needles Set", category: "Crafts", subcategory: "Tools", quantity: 1 },
    { container_id: containerMap["Yarn Basket"], name: "Crochet Hooks", category: "Crafts", subcategory: "Tools", quantity: 8 },
    { container_id: containerMap["Yarn Basket"], name: "Stitch Markers", category: "Crafts", subcategory: "Notions", quantity: 50 },
    
    // Shoes
    { container_id: containerMap["Shoe Rack"], name: "Running Shoes", category: "Clothing", subcategory: "Footwear", brand: "Nike", quantity: 2 },
    { container_id: containerMap["Shoe Rack"], name: "Hiking Boots", category: "Clothing", subcategory: "Footwear", brand: "Merrell", quantity: 2 },
    { container_id: containerMap["Shoe Rack"], name: "Dress Shoes", category: "Clothing", subcategory: "Footwear", quantity: 4 },
    { container_id: containerMap["Shoe Rack"], name: "Sandals", category: "Clothing", subcategory: "Footwear", quantity: 4, seasonal_tags: ["summer"] },
    
    // Accessories
    { container_id: containerMap["Accessories Drawer"], name: "Watches", category: "Accessories", subcategory: "Jewelry", quantity: 3 },
    { container_id: containerMap["Accessories Drawer"], name: "Belts", category: "Accessories", quantity: 6 },
    { container_id: containerMap["Accessories Drawer"], name: "Sunglasses", category: "Accessories", quantity: 5 },
    { container_id: containerMap["Accessories Drawer"], name: "Scarves", category: "Accessories", quantity: 8, seasonal_tags: ["winter", "fall"] },
  ];

  // Filter out any items with undefined member_ids
  const cleanItemData = itemData.map(item => ({
    ...item,
    member_ids: item.member_ids?.filter((id): id is string => id !== undefined) || [],
  }));

  const createdItems = await db.insert(items).values(cleanItemData).returning();
  console.log(`✅ Created ${createdItems.length} items`);

  // Update container item counts
  for (const container of createdContainers) {
    const itemCount = createdItems.filter(i => i.container_id === container.id).length;
    await db.update(containers)
      .set({ item_count: itemCount })
      .where(sql`id = ${container.id}`);
  }
  console.log(`✅ Updated container item counts`);

  console.log("\n🎉 Demo data seeded successfully!");
  console.log("\n📋 Demo Account:");
  console.log(`   Username: ${DEMO_USER.username}`);
  console.log(`   Password: ${DEMO_USER.password}`);
  console.log(`   Email: ${DEMO_USER.email}`);
  console.log(`   Credits: 50`);
  console.log("\n   → 1 location, 6 rooms, 20 containers, ${createdItems.length} items");
  
  process.exit(0);
}

// Need to import sql for the update
import { sql } from "drizzle-orm";

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
