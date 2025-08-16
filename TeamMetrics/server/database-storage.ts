import { 
  users,
  services,
  serviceRequests,
  ratings,
  technicianServices,
  type User, 
  type InsertUser,
  type Service,
  type InsertService,
  type ServiceRequest,
  type InsertServiceRequest,
  type Rating,
  type InsertRating,
  type TechnicianService,
  type InsertTechnicianService
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";
import type { IStorage } from "./storage";

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getServices(): Promise<Service[]> {
    return await db.select().from(services);
  }

  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  async getServiceRequests(): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests);
  }

  async getServiceRequest(id: string): Promise<ServiceRequest | undefined> {
    const [request] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, id));
    return request || undefined;
  }

  async getServiceRequestsByClient(clientId: string): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).where(eq(serviceRequests.clientId, clientId));
  }

  async getServiceRequestsByTechnician(technicianId: string): Promise<ServiceRequest[]> {
    return await db.select().from(serviceRequests).where(eq(serviceRequests.technicianId, technicianId));
  }

  async createServiceRequest(insertRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const [request] = await db
      .insert(serviceRequests)
      .values(insertRequest)
      .returning();
    return request;
  }

  async updateServiceRequest(id: string, requestData: Partial<InsertServiceRequest>): Promise<ServiceRequest | undefined> {
    const [request] = await db
      .update(serviceRequests)
      .set(requestData)
      .where(eq(serviceRequests.id, id))
      .returning();
    return request || undefined;
  }

  async getRatings(): Promise<Rating[]> {
    return await db.select().from(ratings);
  }

  async getRating(id: string): Promise<Rating | undefined> {
    const [rating] = await db.select().from(ratings).where(eq(ratings.id, id));
    return rating || undefined;
  }

  async getRatingsByUser(userId: string): Promise<Rating[]> {
    return await db.select().from(ratings).where(eq(ratings.toUserId, userId));
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const [rating] = await db
      .insert(ratings)
      .values(insertRating)
      .returning();
    return rating;
  }

  async getTechnicianServices(technicianId: string): Promise<TechnicianService[]> {
    return await db.select().from(technicianServices).where(eq(technicianServices.technicianId, technicianId));
  }

  async createTechnicianService(insertTechnicianService: InsertTechnicianService): Promise<TechnicianService> {
    const [technicianService] = await db
      .insert(technicianServices)
      .values(insertTechnicianService)
      .returning();
    return technicianService;
  }

  async getTechniciansForService(serviceId: string): Promise<User[]> {
    // Get technician IDs for this service
    const technicianServiceRecords = await db
      .select()
      .from(technicianServices)
      .where(and(
        eq(technicianServices.serviceId, serviceId),
        eq(technicianServices.available, true)
      ));

    // Get the actual user records for these technicians
    const technicianUsers: User[] = [];
    for (const record of technicianServiceRecords) {
      const user = await this.getUser(record.technicianId);
      if (user) {
        technicianUsers.push(user);
      }
    }

    return technicianUsers;
  }

  async getTechnicians(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.userType, "Technician"));
  }
}