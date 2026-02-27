import { db } from "./db";
import {
  businesses,
  customers,
  visitsLog,
  type Business,
  type InsertBusiness,
  type Customer,
  type InsertCustomer,
  type VisitLog,
  type InsertVisitLog,
  type UpdateBusinessRequest,
} from "@shared/schema";
import { eq, ilike, and, or } from "drizzle-orm";

export interface IStorage {
  // Businesses
  getBusiness(id: number): Promise<Business | undefined>;
  getBusinessByEmail(email: string): Promise<Business | undefined>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: number, updates: UpdateBusinessRequest): Promise<Business>;

  // Customers
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomersByBusiness(businessId: number, search?: string): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomerVisits(id: string, newVisits: number, newRewards: number): Promise<Customer>;

  // Visits
  createVisitLog(log: InsertVisitLog): Promise<VisitLog>;
}

export class DatabaseStorage implements IStorage {
  async getBusiness(id: number): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.id, id));
    return business;
  }

  async getBusinessByEmail(email: string): Promise<Business | undefined> {
    const [business] = await db.select().from(businesses).where(eq(businesses.email, email));
    return business;
  }

  async createBusiness(business: InsertBusiness): Promise<Business> {
    const [created] = await db.insert(businesses).values(business).returning();
    return created;
  }

  async updateBusiness(id: number, updates: UpdateBusinessRequest): Promise<Business> {
    const [updated] = await db.update(businesses).set(updates).where(eq(businesses.id, id)).returning();
    return updated;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async getCustomersByBusiness(businessId: number, search?: string): Promise<Customer[]> {
    let query = db.select().from(customers).where(eq(customers.businessId, businessId));
    if (search) {
      const allCustomers = await query;
      const lowerSearch = search.toLowerCase();
      return allCustomers.filter(c => c.name.toLowerCase().includes(lowerSearch) || c.phone.includes(search));
    }
    return await query;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [created] = await db.insert(customers).values(customer).returning();
    return created;
  }

  async updateCustomerVisits(id: string, newVisits: number, newRewards: number): Promise<Customer> {
    const [updated] = await db.update(customers)
      .set({ visitsCount: newVisits, rewardsRedeemed: newRewards })
      .where(eq(customers.id, id))
      .returning();
    return updated;
  }

  async createVisitLog(log: InsertVisitLog): Promise<VisitLog> {
    const [created] = await db.insert(visitsLog).values(log).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
