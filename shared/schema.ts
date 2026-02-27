import { pgTable, text, serial, integer, timestamp, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Businesses
export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  logoUrl: text("logo_url"),
  visitsRequired: integer("visits_required").notNull().default(10),
  rewardDescription: text("reward_description").notNull().default("Free Coffee"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Customers
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey(), // We'll generate a unique nano ID or UUID
  businessId: integer("business_id").notNull().references(() => businesses.id),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  birthday: text("birthday"),
  visitsCount: integer("visits_count").notNull().default(0),
  rewardsRedeemed: integer("rewards_redeemed").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Visits Log
export const visitsLog = pgTable("visits_log", {
  id: serial("id").primaryKey(),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  businessId: integer("business_id").notNull().references(() => businesses.id),
  type: text("type").notNull(), // 'visit' or 'reward_redeemed'
  timestamp: timestamp("timestamp").defaultNow(),
});

export const businessRelations = relations(businesses, ({ many }) => ({
  customers: many(customers),
  visitsLogs: many(visitsLog),
}));

export const customerRelations = relations(customers, ({ one, many }) => ({
  business: one(businesses, {
    fields: [customers.businessId],
    references: [businesses.id],
  }),
  visitsLogs: many(visitsLog),
}));

// Base Schemas
export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true, createdAt: true });
export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true, createdAt: true, visitsCount: true, rewardsRedeemed: true });
export const insertVisitLogSchema = createInsertSchema(visitsLog).omit({ id: true, timestamp: true });

// Exports
export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type VisitLog = typeof visitsLog.$inferSelect;
export type InsertVisitLog = z.infer<typeof insertVisitLogSchema>;

// Request Types
export type RegisterBusinessRequest = z.infer<typeof insertBusinessSchema>;
export const loginBusinessSchema = z.object({ email: z.string(), password: z.string() });
export type LoginBusinessRequest = z.infer<typeof loginBusinessSchema>;
export type UpdateBusinessRequest = Partial<InsertBusiness>;
export type RegisterCustomerRequest = z.infer<typeof insertCustomerSchema>;

export type ScanCustomerRequest = { customerId: string };
export type RedeemRewardRequest = { customerId: string };

// Response Types
export type BusinessResponse = Omit<Business, "passwordHash">;
export type CustomerResponse = Customer;
export type CustomerListResponse = Customer[];
export type ScanResponse = { success: boolean, customer: Customer, isRewardAvailable: boolean, message: string };

export type AuthResponse = { user: BusinessResponse | null };
