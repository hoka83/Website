import { db } from "./db";
import { users, services, serviceRequests, ratings, technicianServices } from "@shared/schema";
import { randomUUID } from "crypto";

export async function seedDatabase() {
  // Check if data already exists
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded, skipping...");
    return;
  }

  console.log("Seeding database with sample data...");

  // Sample services
  const sampleServices = [
    { id: randomUUID(), name: "Plumbing Repair", description: "Fix leaks, unclog drains, repair pipes", category: "plumbing", basePrice: "75.00" },
    { id: randomUUID(), name: "Electrical Work", description: "Install outlets, fix wiring, electrical repairs", category: "electrical", basePrice: "85.00" },
    { id: randomUUID(), name: "House Cleaning", description: "Deep cleaning, regular maintenance", category: "cleaning", basePrice: "60.00" },
    { id: randomUUID(), name: "HVAC Service", description: "AC repair, heating system maintenance", category: "hvac", basePrice: "95.00" },
    { id: randomUUID(), name: "Appliance Repair", description: "Fix washing machines, refrigerators, ovens", category: "appliance", basePrice: "70.00" }
  ];

  // Insert services
  await db.insert(services).values(sampleServices);
  console.log("✓ Services seeded");

  // Sample users
  const sampleUsers = [
    { id: randomUUID(), email: "john.client@email.com", password: "password123", name: "John Smith", userType: "Client", phone: "555-0101", location: "Downtown", rating: "0", totalRatings: 0, createdAt: new Date() },
    { id: randomUUID(), email: "jane.client@email.com", password: "password123", name: "Jane Doe", userType: "Client", phone: "555-0102", location: "Uptown", rating: "0", totalRatings: 0, createdAt: new Date() },
    { id: randomUUID(), email: "mike.plumber@email.com", password: "password123", name: "Mike Wilson", userType: "Technician", phone: "555-0201", location: "Downtown", rating: "4.8", totalRatings: 15, createdAt: new Date() },
    { id: randomUUID(), email: "sarah.electrician@email.com", password: "password123", name: "Sarah Johnson", userType: "Technician", phone: "555-0202", location: "Midtown", rating: "4.9", totalRatings: 23, createdAt: new Date() },
    { id: randomUUID(), email: "bob.cleaner@email.com", password: "password123", name: "Bob Martinez", userType: "Technician", phone: "555-0203", location: "Uptown", rating: "4.7", totalRatings: 18, createdAt: new Date() },
    { id: randomUUID(), email: "lisa.hvac@email.com", password: "password123", name: "Lisa Chen", userType: "Technician", phone: "555-0204", location: "Downtown", rating: "4.6", totalRatings: 12, createdAt: new Date() }
  ];

  // Insert users
  await db.insert(users).values(sampleUsers);
  console.log("✓ Users seeded");

  // Get inserted IDs for relationships
  const insertedUsers = await db.select().from(users);
  const insertedServices = await db.select().from(services);

  const userMap = Object.fromEntries(insertedUsers.map(u => [u.email, u.id]));
  const serviceMap = Object.fromEntries(insertedServices.map(s => [s.name, s.id]));

  // Technician Services mapping
  const technicianServiceMappings = [
    { technicianEmail: "mike.plumber@email.com", serviceName: "Plumbing Repair" },
    { technicianEmail: "sarah.electrician@email.com", serviceName: "Electrical Work" },
    { technicianEmail: "bob.cleaner@email.com", serviceName: "House Cleaning" },
    { technicianEmail: "lisa.hvac@email.com", serviceName: "HVAC Service" },
    { technicianEmail: "mike.plumber@email.com", serviceName: "Appliance Repair" }, // Mike also does appliances
  ];

  const technicianServiceData = technicianServiceMappings.map(mapping => ({
    id: randomUUID(),
    technicianId: userMap[mapping.technicianEmail],
    serviceId: serviceMap[mapping.serviceName],
    available: true
  }));

  await db.insert(technicianServices).values(technicianServiceData);
  console.log("✓ Technician services seeded");

  // Sample service requests
  const sampleRequests = [
    {
      id: randomUUID(),
      title: "Kitchen Sink Leak",
      description: "My kitchen sink has been leaking for two days",
      location: "123 Main St, Downtown",
      status: "pending",
      clientId: userMap["john.client@email.com"],
      serviceId: serviceMap["Plumbing Repair"],
      technicianId: null,
      price: null,
      scheduledDate: null,
      completedDate: null,
      createdAt: new Date()
    },
    {
      id: randomUUID(),
      title: "Outlet Installation",
      description: "Need to install 2 new outlets in the bedroom",
      location: "456 Oak Ave, Midtown",
      status: "in_progress",
      clientId: userMap["jane.client@email.com"],
      serviceId: serviceMap["Electrical Work"],
      technicianId: userMap["sarah.electrician@email.com"],
      price: "120.00",
      scheduledDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      completedDate: null,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    },
    {
      id: randomUUID(),
      title: "Deep House Cleaning",
      description: "Full house cleaning before family visit",
      location: "789 Pine St, Uptown",
      status: "completed",
      clientId: userMap["john.client@email.com"],
      serviceId: serviceMap["House Cleaning"],
      technicianId: userMap["bob.cleaner@email.com"],
      price: "85.00",
      scheduledDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Week ago
      completedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) // 10 days ago
    }
  ];

  await db.insert(serviceRequests).values(sampleRequests);
  console.log("✓ Service requests seeded");

  // Sample ratings
  const completedRequest = sampleRequests.find(r => r.status === "completed");
  if (completedRequest) {
    const sampleRatings = [
      {
        id: randomUUID(),
        rating: 5,
        comment: "Excellent work! Very professional and thorough.",
        serviceRequestId: completedRequest.id,
        fromUserId: completedRequest.clientId,
        toUserId: completedRequest.technicianId!,
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4 days ago
      }
    ];

    await db.insert(ratings).values(sampleRatings);
    console.log("✓ Ratings seeded");
  }

  console.log("Database seeding completed successfully!");
}