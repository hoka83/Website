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
import { randomUUID } from "crypto";
import type { IStorage } from "./storage";

export class MemoryStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private services: Map<string, Service> = new Map();
  private serviceRequests: Map<string, ServiceRequest> = new Map();
  private ratings: Map<string, Rating> = new Map();
  private technicianServices: Map<string, TechnicianService> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample services
    const sampleServices = [
      { name: "Plumbing Repair", description: "Fix leaks, unclog drains, repair pipes", category: "plumbing", basePrice: "75.00" },
      { name: "Electrical Work", description: "Install outlets, fix wiring, electrical repairs", category: "electrical", basePrice: "85.00" },
      { name: "House Cleaning", description: "Deep cleaning, regular maintenance", category: "cleaning", basePrice: "60.00" },
      { name: "HVAC Service", description: "AC repair, heating system maintenance", category: "hvac", basePrice: "95.00" },
      { name: "Appliance Repair", description: "Fix washing machines, refrigerators, ovens", category: "appliance", basePrice: "70.00" }
    ];

    sampleServices.forEach(service => {
      const id = randomUUID();
      this.services.set(id, { id, ...service });
    });

    // Sample users (clients and technicians)
    const sampleUsers = [
      { email: "john.client@email.com", password: "password123", name: "John Smith", userType: "Client", phone: "555-0101", location: "Downtown", rating: "0", totalRatings: 0 },
      { email: "jane.client@email.com", password: "password123", name: "Jane Doe", userType: "Client", phone: "555-0102", location: "Uptown", rating: "0", totalRatings: 0 },
      { email: "mike.plumber@email.com", password: "password123", name: "Mike Wilson", userType: "Technician", phone: "555-0201", location: "Downtown", rating: "4.8", totalRatings: 15 },
      { email: "sarah.electrician@email.com", password: "password123", name: "Sarah Johnson", userType: "Technician", phone: "555-0202", location: "Midtown", rating: "4.9", totalRatings: 23 },
      { email: "bob.cleaner@email.com", password: "password123", name: "Bob Martinez", userType: "Technician", phone: "555-0203", location: "Uptown", rating: "4.7", totalRatings: 18 },
      { email: "lisa.hvac@email.com", password: "password123", name: "Lisa Chen", userType: "Technician", phone: "555-0204", location: "Downtown", rating: "4.6", totalRatings: 12 }
    ];

    const userIds: { [key: string]: string } = {};
    const serviceIds = Array.from(this.services.keys());

    sampleUsers.forEach(user => {
      const id = randomUUID();
      userIds[user.email] = id;
      this.users.set(id, { id, ...user, createdAt: new Date() });
    });

    // Assign services to technicians
    const technicianServiceMappings = [
      { email: "mike.plumber@email.com", serviceIndex: 0 }, // Plumbing
      { email: "sarah.electrician@email.com", serviceIndex: 1 }, // Electrical
      { email: "bob.cleaner@email.com", serviceIndex: 2 }, // Cleaning
      { email: "lisa.hvac@email.com", serviceIndex: 3 }, // HVAC
    ];

    technicianServiceMappings.forEach(mapping => {
      const technicianId = userIds[mapping.email];
      const serviceId = serviceIds[mapping.serviceIndex];
      if (technicianId && serviceId) {
        const id = randomUUID();
        this.technicianServices.set(id, {
          id,
          technicianId,
          serviceId,
          available: true
        });
      }
    });

    // Sample service requests
    const sampleRequests = [
      {
        clientId: userIds["john.client@email.com"],
        serviceId: serviceIds[0],
        description: "Kitchen sink is leaking badly",
        location: "123 Main St, Downtown",
        urgency: "high",
        status: "pending",
        price: "75.00",
        technicianId: userIds["mike.plumber@email.com"]
      },
      {
        clientId: userIds["jane.client@email.com"],
        serviceId: serviceIds[1],
        description: "Need new outlet installed in bedroom",
        location: "456 Oak Ave, Uptown",
        urgency: "medium",
        status: "completed",
        price: "120.00",
        technicianId: userIds["sarah.electrician@email.com"]
      },
      {
        clientId: userIds["john.client@email.com"],
        serviceId: serviceIds[2],
        description: "Deep cleaning for 2-bedroom apartment",
        location: "123 Main St, Downtown",
        urgency: "low",
        status: "accepted",
        price: "150.00",
        technicianId: userIds["bob.cleaner@email.com"]
      }
    ];

    sampleRequests.forEach(request => {
      const id = randomUUID();
      this.serviceRequests.set(id, {
        id,
        ...request,
        technicianId: request.technicianId || null,
        scheduledDate: null,
        completedDate: request.status === "completed" ? new Date() : null,
        createdAt: new Date()
      });
    });

    // Sample ratings
    const completedRequestId = Array.from(this.serviceRequests.values()).find(req => req.status === "completed")?.id;
    if (completedRequestId) {
      const ratingId = randomUUID();
      this.ratings.set(ratingId, {
        id: ratingId,
        serviceRequestId: completedRequestId,
        fromUserId: userIds["jane.client@email.com"],
        toUserId: userIds["sarah.electrician@email.com"],
        rating: 5,
        comment: "Excellent work! Very professional and quick.",
        createdAt: new Date()
      });
    }
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      id, 
      ...insertUser, 
      phone: insertUser.phone || null,
      location: insertUser.location || null,
      rating: insertUser.rating || null,
      totalRatings: insertUser.totalRatings || null,
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, insertUser: Partial<InsertUser>): Promise<User | undefined> {
    const existing = this.users.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...insertUser };
    this.users.set(id, updated);
    return updated;
  }

  // Service methods
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = { 
      id, 
      ...insertService,
      description: insertService.description || null
    };
    this.services.set(id, service);
    return service;
  }

  // Service Request methods
  async getServiceRequests(): Promise<ServiceRequest[]> {
    return Array.from(this.serviceRequests.values());
  }

  async getServiceRequest(id: string): Promise<ServiceRequest | undefined> {
    return this.serviceRequests.get(id);
  }

  async getServiceRequestsByClient(clientId: string): Promise<ServiceRequest[]> {
    return Array.from(this.serviceRequests.values()).filter(req => req.clientId === clientId);
  }

  async getServiceRequestsByTechnician(technicianId: string): Promise<ServiceRequest[]> {
    return Array.from(this.serviceRequests.values()).filter(req => req.technicianId === technicianId);
  }

  async createServiceRequest(insertRequest: InsertServiceRequest): Promise<ServiceRequest> {
    const id = randomUUID();
    const request: ServiceRequest = {
      id,
      ...insertRequest,
      technicianId: insertRequest.technicianId || null,
      scheduledDate: insertRequest.scheduledDate || null,
      completedDate: insertRequest.completedDate || null,
      createdAt: new Date()
    };
    this.serviceRequests.set(id, request);
    return request;
  }

  async updateServiceRequest(id: string, insertRequest: Partial<InsertServiceRequest>): Promise<ServiceRequest | undefined> {
    const existing = this.serviceRequests.get(id);
    if (!existing) return undefined;

    const updated = { ...existing, ...insertRequest };
    this.serviceRequests.set(id, updated);
    return updated;
  }

  // Rating methods
  async getRatings(): Promise<Rating[]> {
    return Array.from(this.ratings.values());
  }

  async getRating(id: string): Promise<Rating | undefined> {
    return this.ratings.get(id);
  }

  async getRatingsByUser(userId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values()).filter(rating => rating.toUserId === userId);
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const id = randomUUID();
    const rating: Rating = {
      id,
      ...insertRating,
      comment: insertRating.comment || null,
      createdAt: new Date()
    };
    this.ratings.set(id, rating);
    return rating;
  }

  // Technician Service methods
  async getTechnicianServices(technicianId: string): Promise<TechnicianService[]> {
    return Array.from(this.technicianServices.values()).filter(ts => ts.technicianId === technicianId);
  }

  async createTechnicianService(insertTechnicianService: InsertTechnicianService): Promise<TechnicianService> {
    const id = randomUUID();
    const technicianService: TechnicianService = {
      id,
      ...insertTechnicianService
    };
    this.technicianServices.set(id, technicianService);
    return technicianService;
  }

  async getTechniciansForService(serviceId: string): Promise<User[]> {
    const technicianServiceRecords = Array.from(this.technicianServices.values())
      .filter(ts => ts.serviceId === serviceId && ts.available);

    const technicians: User[] = [];
    for (const record of technicianServiceRecords) {
      const user = this.users.get(record.technicianId);
      if (user) {
        technicians.push(user);
      }
    }

    return technicians;
  }

  async getTechnicians(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.userType === "Technician");
  }
}