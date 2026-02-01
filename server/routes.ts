import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLocationSchema, insertRoomSchema, insertContainerSchema, insertItemSchema, insertMemberSchema } from "@shared/schema";
import { z } from "zod";
import OpenAI from "openai";
import Stripe from "stripe";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

function getUserId(req: Request): string | null {
  return req.session?.userId || null;
}

function requireUser(req: Request, res: Response): string | null {
  const userId = getUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Authentication required" });
    return null;
  }
  return userId;
}

async function verifyContainerOwnership(containerId: string, userId: string): Promise<boolean> {
  const container = await storage.getContainer(containerId);
  if (!container) return false;
  const room = await storage.getRoom(container.room_id);
  if (!room) return false;
  const location = await storage.getLocation(room.location_id);
  return location?.user_id === userId;
}

async function verifyRoomOwnership(roomId: string, userId: string): Promise<boolean> {
  const room = await storage.getRoom(roomId);
  if (!room) return false;
  const location = await storage.getLocation(room.location_id);
  return location?.user_id === userId;
}

// Credit pricing: Each credit = $0.05, so $5 = 100 credits, $10 = 200 credits
const CREDIT_PACKAGES = [
  { id: "credits_100", amount: 500, credits: 100, label: "$5 - 100 Credits" },
  { id: "credits_200", amount: 1000, credits: 200, label: "$10 - 200 Credits" },
  { id: "credits_500", amount: 2000, credits: 500, label: "$20 - 500 Credits" },
];

const CREDITS_PER_SCAN = 1;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Locations API
  app.get("/api/locations", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const locations = await storage.getLocationsByUserId(userId);
      res.json(locations);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/locations", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const data = insertLocationSchema.parse({ ...req.body, user_id: userId });
      const location = await storage.createLocation(data);
      res.status(201).json(location);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/locations/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const location = await storage.getLocation(req.params.id);
      if (!location) return res.status(404).json({ error: "Location not found" });
      if (location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      res.json(location);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/locations/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const existing = await storage.getLocation(req.params.id);
      if (!existing) return res.status(404).json({ error: "Location not found" });
      if (existing.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const location = await storage.updateLocation(req.params.id, req.body);
      res.json(location);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/locations/sync", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const { id, name, address, notes } = req.body;
      
      if (!id || !name) {
        return res.status(400).json({ error: "id and name are required" });
      }
      
      const location = await storage.upsertLocation({
        id,
        user_id: userId,
        name,
        address: address || null,
        notes: notes || null,
      });
      res.status(200).json(location);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/locations/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const location = await storage.getLocation(req.params.id);
      if (!location) return res.status(404).json({ error: "Location not found" });
      if (location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      await storage.deleteLocation(req.params.id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Rooms API
  app.get("/api/rooms", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const rooms = await storage.getAllRooms(userId);
      res.json(rooms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/locations/:locationId/rooms", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const location = await storage.getLocation(req.params.locationId);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const rooms = await storage.getRoomsByLocationId(req.params.locationId);
      res.json(rooms);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const room = await storage.getRoom(req.params.id);
      if (!room) return res.status(404).json({ error: "Room not found" });
      
      const location = await storage.getLocation(room.location_id);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      res.json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rooms", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const location = await storage.getLocation(req.body.location_id);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const data = insertRoomSchema.parse(req.body);
      const room = await storage.createRoom(data);
      res.status(201).json(room);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/rooms/sync", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const { id, location_id, name, description, sort_order } = req.body;
      
      if (!id || !location_id || !name) {
        return res.status(400).json({ error: "id, location_id, and name are required" });
      }
      
      const location = await storage.getLocation(location_id);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const room = await storage.upsertRoom({
        id,
        location_id,
        name,
        description: description || null,
        sort_order: sort_order ?? 0,
      });
      res.status(200).json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/rooms/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const existingRoom = await storage.getRoom(req.params.id);
      if (!existingRoom) return res.status(404).json({ error: "Room not found" });
      
      const location = await storage.getLocation(existingRoom.location_id);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const room = await storage.updateRoom(req.params.id, req.body);
      res.json(room);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/rooms/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const room = await storage.getRoom(req.params.id);
      if (!room) return res.status(404).json({ error: "Room not found" });
      
      const location = await storage.getLocation(room.location_id);
      if (!location || location.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      await storage.deleteRoom(req.params.id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Containers API
  app.get("/api/containers", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const containers = await storage.getAllContainers(userId);
      res.json(containers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/rooms/:roomId/containers", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyRoomOwnership(req.params.roomId, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const containers = await storage.getContainersByRoomId(req.params.roomId);
      res.json(containers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/containers/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const container = await storage.getContainer(req.params.id);
      if (!container) return res.status(404).json({ error: "Container not found" });
      
      if (!await verifyContainerOwnership(req.params.id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      res.json(container);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/containers", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyRoomOwnership(req.body.room_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const data = insertContainerSchema.parse(req.body);
      const container = await storage.createContainer(data);
      res.status(201).json(container);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/containers/sync", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const { id, room_id, name, container_type, label_text, color, size, notes, qr_code, image_url } = req.body;
      
      if (!id || !room_id || !name) {
        return res.status(400).json({ error: "id, room_id, and name are required" });
      }
      
      if (!await verifyRoomOwnership(room_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const container = await storage.upsertContainer({
        id,
        room_id,
        name,
        container_type: container_type || "bin",
        label_text: label_text || null,
        color: color || null,
        size: size || null,
        notes: notes || null,
        qr_code: qr_code || null,
        image_url: image_url || null,
      });
      res.status(200).json(container);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/containers/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyContainerOwnership(req.params.id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const container = await storage.updateContainer(req.params.id, req.body);
      if (!container) return res.status(404).json({ error: "Container not found" });
      res.json(container);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/containers/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyContainerOwnership(req.params.id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      await storage.deleteContainer(req.params.id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Items API
  app.get("/api/items", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const items = await storage.getAllItems(userId);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/containers/:containerId/items", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyContainerOwnership(req.params.containerId, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const items = await storage.getItemsByContainerId(req.params.containerId);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/items/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const item = await storage.getItem(req.params.id);
      if (!item) return res.status(404).json({ error: "Item not found" });
      
      if (!await verifyContainerOwnership(item.container_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/items", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      if (!await verifyContainerOwnership(req.body.container_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const data = insertItemSchema.parse(req.body);
      const item = await storage.createItem(data);
      res.status(201).json(item);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/items/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const existingItem = await storage.getItem(req.params.id);
      if (!existingItem) return res.status(404).json({ error: "Item not found" });
      
      if (!await verifyContainerOwnership(existingItem.container_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      const item = await storage.updateItem(req.params.id, req.body);
      res.json(item);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/items/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const item = await storage.getItem(req.params.id);
      if (!item) return res.status(404).json({ error: "Item not found" });
      
      if (!await verifyContainerOwnership(item.container_id, userId)) {
        return res.status(403).json({ error: "Access denied" });
      }
      
      await storage.deleteItem(req.params.id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/items/search", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const query = req.query.q as string;
      if (!query) return res.status(400).json({ error: "Query parameter 'q' is required" });
      
      const items = await storage.searchItems(userId, query);
      res.json(items);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Members API
  app.get("/api/members", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const members = await storage.getMembersByUserId(userId);
      res.json(members);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/members", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const data = insertMemberSchema.parse({ ...req.body, user_id: userId });
      const member = await storage.createMember(data);
      res.status(201).json(member);
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/members/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const existingMember = await storage.getMember(req.params.id);
      if (!existingMember) return res.status(404).json({ error: "Member not found" });
      if (existingMember.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      const member = await storage.updateMember(req.params.id, req.body);
      res.json(member);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/members/:id", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const member = await storage.getMember(req.params.id);
      if (!member) return res.status(404).json({ error: "Member not found" });
      if (member.user_id !== userId) return res.status(403).json({ error: "Access denied" });
      
      await storage.deleteMember(req.params.id);
      res.status(200).json({ success: true });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // AI Vision API for scanning items (costs 1 credit per scan)
  app.post("/api/ai/analyze-image", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const { image } = req.body;
      if (!image) {
        return res.status(400).json({ error: "Image data is required" });
      }

      // Atomically deduct 1 credit before calling OpenAI (prevents race conditions)
      const deductResult = await storage.deductCredits(userId, 1);
      if (!deductResult.success) {
        return res.status(402).json({ error: "Insufficient credits. Please purchase more credits to use AI scanning." });
      }

      // Extract base64 data if it's a data URL
      const base64Image = image.replace(/^data:image\/\w+;base64,/, "");

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert at identifying household items and categorizing them for inventory management. 
Analyze the image carefully and provide detailed, accurate information about the item in JSON format.

You MUST return a JSON object with these exact fields:
- name: string (a simple, everyday name that a regular person would use - e.g. "Winter Hat" not "Knitted Pom Beanie")
- description: string (detailed description including visible features)
- category: string (one of: Clothing, Electronics, Tools, Kitchen, Sports, Toys, Books, Furniture, Decor, Office, Outdoors, Automotive, Health, Other)
- subcategory: string (more specific type within category)
- brand: string or null (brand name if visible on the item - look for logos, text, labels)
- color: string (primary color(s) of the item, e.g. "black", "red and white", "navy blue")
- tags: array of strings - IMPORTANT: Include BOTH specific AND broad/general terms that people might search for. For example:
  * A beanie should include tags: ["beanie", "hat", "winter hat", "headwear", "warm"]
  * Gloves should include tags: ["gloves", "winter gloves", "handwear", "warm"]
  * A screwdriver should include tags: ["screwdriver", "tool", "hand tool", "hardware"]
  Think about what everyday terms a person might type when searching for this item.
- attributes: object with optional fields: size, material, condition

Be very specific about what you actually see in the image. Look carefully for:
- Brand logos or text
- Actual colors (not guessing)
- Specific product type`
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Look at this image carefully. Identify the exact item, its brand (if any logo or text is visible), its actual color(s), and provide accurate details. Return JSON."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`
                }
              }
            ],
          },
        ],
        response_format: { type: "json_object" },
        max_tokens: 1024,
      });

      const result = JSON.parse(response.choices[0].message.content || "{}");
      
      res.json({
        name: result.name || "Unknown Item",
        description: result.description || "",
        category: result.category || "Other",
        subcategory: result.subcategory || "",
        brand: result.brand || null,
        color: result.color || null,
        tags: result.tags || [],
        attributes: result.attributes || {},
        confidence: 0.95
      });
    } catch (error: any) {
      console.error("AI Analysis error:", error);
      res.status(500).json({ error: "Failed to analyze image: " + error.message });
    }
  });

  // Credits API
  app.get("/api/credits", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ credits: user.credits });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/credits/packages", async (_req, res) => {
    res.json(CREDIT_PACKAGES);
  });

  app.post("/api/credits/check", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const hasCredits = user.credits >= CREDITS_PER_SCAN;
      res.json({ hasCredits, credits: user.credits, required: CREDITS_PER_SCAN });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/credits/deduct", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      const { amount = CREDITS_PER_SCAN } = req.body;
      
      const result = await storage.deductCredits(userId, amount);
      
      if (!result.success) {
        const user = await storage.getUser(userId);
        return res.status(402).json({ 
          error: "Insufficient credits", 
          credits: user?.credits ?? 0,
          success: false 
        });
      }
      
      res.json({ success: true, credits: result.user?.credits || 0 });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Stripe Payment API
  app.post("/api/payments/create-checkout", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ error: "Payment processing is not configured" });
      }
      
      const userId = requireUser(req, res);
      if (!userId) return;
      const { packageId } = req.body;
      
      const creditPackage = CREDIT_PACKAGES.find(p => p.id === packageId);
      if (!creditPackage) {
        return res.status(400).json({ error: "Invalid package selected" });
      }
      
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: creditPackage.label,
                description: `${creditPackage.credits} credits for Box Brain item scanning`,
              },
              unit_amount: creditPackage.amount,
            },
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${req.headers.origin}/settings?payment=success&credits=${creditPackage.credits}`,
        cancel_url: `${req.headers.origin}/settings?payment=cancelled`,
        metadata: {
          userId,
          packageId,
          credits: creditPackage.credits.toString(),
        },
      });
      
      res.json({ url: session.url });
    } catch (error: any) {
      console.error("Stripe checkout error:", error);
      res.status(500).json({ error: "Failed to create payment session" });
    }
  });

  // Stripe webhook for successful payments
  app.post("/api/webhooks/stripe", async (req, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ error: "Payment processing is not configured" });
      }
      
      const sig = req.headers["stripe-signature"] as string;
      const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
      
      let event: Stripe.Event;
      
      if (webhookSecret && sig) {
        try {
          // Use raw body buffer for signature verification (set in server/index.ts)
          const rawBody = (req as any).rawBody;
          if (!rawBody) {
            console.error("Raw body not available for webhook verification");
            return res.status(400).json({ error: "Raw body not available" });
          }
          event = stripe.webhooks.constructEvent(
            rawBody,
            sig,
            webhookSecret
          );
        } catch (err: any) {
          console.error("Webhook signature verification failed:", err.message);
          return res.status(400).json({ error: "Invalid signature" });
        }
      } else {
        event = req.body as Stripe.Event;
      }
      
      console.log("Stripe webhook received:", event.type);
      
      if (event.type === "checkout.session.completed") {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const credits = parseInt(session.metadata?.credits || "0", 10);
        
        console.log(`Processing checkout: userId=${userId}, credits=${credits}`);
        
        if (userId && credits > 0) {
          const user = await storage.getUser(userId);
          if (user) {
            const newCredits = user.credits + credits;
            await storage.updateUserCredits(userId, newCredits);
            console.log(`Added ${credits} credits to user ${userId}. New balance: ${newCredits}`);
          } else {
            console.error(`User not found: ${userId}`);
          }
        } else {
          console.error(`Invalid metadata: userId=${userId}, credits=${credits}`);
        }
      }
      
      res.json({ received: true });
    } catch (error: any) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Claim 100 test credits (one-time only per user)
  app.post("/api/credits/claim-test", async (req, res) => {
    try {
      const userId = requireUser(req, res);
      if (!userId) return;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (user.test_credits_claimed) {
        return res.status(400).json({ error: "Test credits have already been claimed" });
      }
      
      // Grant 100 test credits and mark as claimed
      const updated = await storage.claimTestCredits(userId, 100);
      res.json({ success: true, credits: updated?.credits || 0 });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return httpServer;
}
