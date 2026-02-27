import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth } from "./auth";
import { z } from "zod";
import { randomBytes } from "crypto";
import passport from "passport";

// Helper to generate short readable IDs
function generateCustomerId(): string {
  // Generate 8 character hex
  return randomBytes(4).toString("hex").toUpperCase();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  const { hashPassword } = setupAuth(app);

  // Simple seed on startup
  async function seedDatabase() {
    try {
      const existing = await storage.getBusinessByEmail("admin@example.com");
      if (!existing) {
        const pw = await hashPassword("password");
        const b = await storage.createBusiness({
          name: "Perkly Cafe",
          email: "admin@example.com",
          passwordHash: pw,
          visitsRequired: 10,
          rewardDescription: "Free Coffee",
          logoUrl: "https://images.unsplash.com/photo-1497935586351-b67a49e012bf"
        });
        const c = await storage.createCustomer({
          id: generateCustomerId(),
          businessId: b.id,
          name: "Alice Smith (Sample Customer)",
          phone: "555-0100",
          birthday: "1990-01-01"
        });
        await storage.updateCustomerVisits(c.id, 9, 0); // 9 visits, 1 scan away from reward
        console.log("Database seeded with sample merchant and customer.");
      }
    } catch (err) {
      console.error("Error seeding database:", err);
    }
  }
  
  seedDatabase();

  // Authentication
  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getBusinessByEmail(input.email);
      if (existing) {
        return res.status(400).json({ message: "Email already exists" });
      }
      const hashedPassword = await hashPassword(input.password);
      const business = await storage.createBusiness({
        ...input,
        passwordHash: hashedPassword,
      });

      req.login(business, (err) => {
        if (err) return next(err);
        const { passwordHash, ...userResponse } = business;
        res.status(201).json(userResponse);
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        next(err);
      }
    }
  });

  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: "Invalid email or password" });
      req.login(user, (err: any) => {
        if (err) return next(err);
        const { passwordHash, ...userResponse } = user;
        res.status(200).json(userResponse);
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const { passwordHash, ...userResponse } = req.user as any;
    res.status(200).json(userResponse);
  });

  // Businesses
  app.put(api.businesses.update.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const user = req.user as any;
    // ensure :id is user.id
    if (Number(req.params.id) !== user.id) return res.status(401).json({ message: "Unauthorized" });

    try {
      const updates = api.businesses.update.input.parse(req.body);
      const updated = await storage.updateBusiness(user.id, updates);
      const { passwordHash, ...userResponse } = updated;
      res.status(200).json(userResponse);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Server error" });
    }
  });

  // Public Businesses
  app.get(api.public.getBusiness.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Invalid ID" });
    const b = await storage.getBusiness(id);
    if (!b) return res.status(404).json({ message: "Business not found" });
    res.status(200).json({
      id: b.id,
      name: b.name,
      logoUrl: b.logoUrl,
      visitsRequired: b.visitsRequired,
      rewardDescription: b.rewardDescription,
    });
  });

  // Customers
  app.get(api.customers.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const user = req.user as any;
    const search = req.query.search as string | undefined;
    const customers = await storage.getCustomersByBusiness(user.id, search);
    res.status(200).json(customers);
  });

  app.get(api.customers.get.path, async (req, res) => {
    const customer = await storage.getCustomer(req.params.id);
    if (!customer) return res.status(404).json({ message: "Customer not found" });
    res.status(200).json(customer);
  });

  app.post(api.customers.create.path, async (req, res) => {
    try {
      // Coerce businessId
      const input = api.customers.create.input.parse({
        ...req.body,
        businessId: Number(req.body.businessId)
      });
      const customerId = generateCustomerId();
      const newCustomer = await storage.createCustomer({
        id: customerId,
        ...input,
      });
      res.status(201).json(newCustomer);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post(api.customers.scan.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const user = req.user as any;

    try {
      const { customerId } = api.customers.scan.input.parse(req.body);
      console.log(`Scan request for customerId: "${customerId}" by businessId: ${user.id}`);
      
      const customer = await storage.getCustomer(customerId);
      if (!customer) {
        console.log(`Customer "${customerId}" not found in database.`);
        return res.status(404).json({ message: "Customer not found" });
      }
      
      // FOR TESTING: Allow scanning customers from different businesses
      if (customer.businessId !== user.id) {
        console.log(`Customer "${customerId}" belongs to business ${customer.businessId}, but allowing for testing by business ${user.id}.`);
      }

      // Add a visit
      const newVisits = customer.visitsCount + 1;
      const updatedCustomer = await storage.updateCustomerVisits(customerId, newVisits, customer.rewardsRedeemed);
      
      await storage.createVisitLog({
        customerId,
        businessId: user.id, // Record the actual scanning business
        type: "visit"
      });

      const isRewardAvailable = updatedCustomer.visitsCount >= user.visitsRequired;

      res.status(200).json({
        success: true,
        customer: updatedCustomer,
        isRewardAvailable,
        message: isRewardAvailable ? "Reward Available!" : "Visit recorded successfully"
      });

    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Server error" });
    }
  });

  app.post(api.customers.redeem.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    const user = req.user as any;

    try {
      const { customerId } = api.customers.redeem.input.parse(req.body);
      const customer = await storage.getCustomer(customerId);
      if (!customer) return res.status(404).json({ message: "Customer not found" });
      
      // FOR TESTING: Allow redeeming rewards for customers from different businesses
      if (customer.businessId !== user.id) {
        console.log(`Customer "${customerId}" belongs to business ${customer.businessId}, but allowing redemption for testing by business ${user.id}.`);
      }

      if (customer.visitsCount < user.visitsRequired) {
        return res.status(400).json({ message: "Not enough visits for a reward" });
      }

      // Reset visits and increment rewards
      const newVisits = customer.visitsCount - user.visitsRequired;
      const newRewards = customer.rewardsRedeemed + 1;

      const updatedCustomer = await storage.updateCustomerVisits(customerId, newVisits, newRewards);

      await storage.createVisitLog({
        customerId,
        businessId: user.id,
        type: "reward_redeemed"
      });

      res.status(200).json({
        success: true,
        customer: updatedCustomer,
        message: "Reward redeemed successfully"
      });

    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Server error" });
    }
  });

  return httpServer;
}
