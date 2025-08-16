import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertServiceSchema, 
  insertServiceRequestSchema, 
  insertRatingSchema, 
  insertTechnicianServiceSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(validatedData);
      res.status(201).json({ user: { ...user, password: undefined } });
    } catch (error) {
      res.status(400).json({ message: "Invalid user data" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log(`Login attempt: ${email}`);
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        console.log(`User not found: ${email}`);
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      console.log(`User found: ${user.email}, stored password: ${user.password}, provided password: ${password}`);
      
      if (user.password !== password) {
        console.log(`Password mismatch for ${email}`);
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      console.log(`Login successful for ${email}`);
      res.json({ user: { ...user, password: undefined } });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ ...user, password: undefined });
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Service routes
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(validatedData);
      res.status(201).json(service);
    } catch (error) {
      res.status(400).json({ message: "Invalid service data" });
    }
  });

  // Service Request routes
  app.get("/api/service-requests", async (req, res) => {
    try {
      const { clientId, technicianId } = req.query;
      let requests;
      
      if (clientId) {
        requests = await storage.getServiceRequestsByClient(clientId as string);
      } else if (technicianId) {
        requests = await storage.getServiceRequestsByTechnician(technicianId as string);
      } else {
        requests = await storage.getServiceRequests();
      }
      
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service requests" });
    }
  });

  app.post("/api/service-requests", async (req, res) => {
    try {
      const validatedData = insertServiceRequestSchema.parse(req.body);
      const request = await storage.createServiceRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid service request data" });
    }
  });

  app.patch("/api/service-requests/:id", async (req, res) => {
    try {
      const validatedData = insertServiceRequestSchema.partial().parse(req.body);
      const request = await storage.updateServiceRequest(req.params.id, validatedData);
      if (!request) {
        return res.status(404).json({ message: "Service request not found" });
      }
      res.json(request);
    } catch (error) {
      res.status(400).json({ message: "Invalid service request data" });
    }
  });

  // Technician routes
  app.get("/api/technicians", async (req, res) => {
    try {
      const { serviceId } = req.query;
      let technicians: any[] = [];
      
      if (serviceId) {
        technicians = await storage.getTechniciansForService(serviceId as string);
      } else {
        // Get all technicians from database
        technicians = await storage.getTechnicians();
      }
      
      res.json(technicians);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch technicians" });
    }
  });

  // Rating routes
  app.get("/api/ratings", async (req, res) => {
    try {
      const { userId } = req.query;
      let ratings;
      
      if (userId) {
        ratings = await storage.getRatingsByUser(userId as string);
      } else {
        ratings = await storage.getRatings();
      }
      
      res.json(ratings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch ratings" });
    }
  });

  app.post("/api/ratings", async (req, res) => {
    try {
      const validatedData = insertRatingSchema.parse(req.body);
      const rating = await storage.createRating(validatedData);
      res.status(201).json(rating);
    } catch (error) {
      res.status(400).json({ message: "Invalid rating data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
