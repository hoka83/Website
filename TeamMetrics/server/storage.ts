import { 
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
import { DatabaseStorage } from "./database-storage";
import { MemoryStorage } from "./memory-storage";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User | undefined>;
  
  // Services
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  
  // Service Requests
  getServiceRequests(): Promise<ServiceRequest[]>;
  getServiceRequest(id: string): Promise<ServiceRequest | undefined>;
  getServiceRequestsByClient(clientId: string): Promise<ServiceRequest[]>;
  getServiceRequestsByTechnician(technicianId: string): Promise<ServiceRequest[]>;
  createServiceRequest(request: InsertServiceRequest): Promise<ServiceRequest>;
  updateServiceRequest(id: string, request: Partial<InsertServiceRequest>): Promise<ServiceRequest | undefined>;
  
  // Ratings
  getRatings(): Promise<Rating[]>;
  getRating(id: string): Promise<Rating | undefined>;
  getRatingsByUser(userId: string): Promise<Rating[]>;
  createRating(rating: InsertRating): Promise<Rating>;
  
  // Technician Services
  getTechnicianServices(technicianId: string): Promise<TechnicianService[]>;
  createTechnicianService(technicianService: InsertTechnicianService): Promise<TechnicianService>;
  getTechniciansForService(serviceId: string): Promise<User[]>;
  getTechnicians(): Promise<User[]>;
}

// Use memory storage for now (switch to DatabaseStorage when DB is available)
export const storage = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('neon.tech') 
  ? new DatabaseStorage() 
  : new MemoryStorage();