import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, LogOut, Star, Clock, CheckCircle, XCircle, User, Phone, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Service, ServiceRequest, User as UserType } from "@shared/schema";

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [isViewingTechnicians, setIsViewingTechnicians] = useState(false);

  const [requestForm, setRequestForm] = useState({
    title: "",
    description: "",
    location: "",
    serviceId: "",
    price: ""
  });

  // Fetch services
  const { data: services } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  // Fetch user's service requests
  const { data: serviceRequests } = useQuery<ServiceRequest[]>({
    queryKey: ["/api/service-requests", { clientId: user?.id }],
  });

  // Fetch technicians for selected service
  const { data: technicians } = useQuery<UserType[]>({
    queryKey: ["/api/technicians", { serviceId: selectedService?.id }],
    enabled: !!selectedService?.id,
  });

  // Create service request mutation
  const createRequestMutation = useMutation({
    mutationFn: async (data: typeof requestForm) => {
      const response = await fetch("/api/service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          clientId: user?.id,
          status: "pending"
        }),
      });
      if (!response.ok) throw new Error("Failed to create request");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      setIsRequestModalOpen(false);
      setRequestForm({ title: "", description: "", location: "", serviceId: "", price: "" });
      toast({ title: "Success", description: "Service request created successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create service request.", variant: "destructive" });
    },
  });

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    createRequestMutation.mutate(requestForm);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-blue-100 text-blue-800";
      case "in_progress": return "bg-purple-100 text-purple-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return <Clock className="h-4 w-4" />;
      case "accepted": case "in_progress": return <Clock className="h-4 w-4" />;
      case "completed": return <CheckCircle className="h-4 w-4" />;
      case "cancelled": return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const renderStars = (rating: string) => {
    const numRating = parseFloat(rating);
    return (
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < numRating ? "fill-current" : ""}`} />
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
              <p className="text-gray-600">Manage your service requests and find trusted professionals</p>
            </div>
            <div className="flex items-center space-x-4">
              <Dialog open={isRequestModalOpen} onOpenChange={setIsRequestModalOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Request Service
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>Request a Service</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCreateRequest} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="service">Service Type</Label>
                        <Select 
                          onValueChange={(value) => setRequestForm(prev => ({ ...prev, serviceId: value }))}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select service" />
                          </SelectTrigger>
                          <SelectContent>
                            {services?.map((service) => (
                              <SelectItem key={service.id} value={service.id}>
                                {service.name} - ${service.basePrice}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="price">Offered Price</Label>
                        <Input
                          id="price"
                          type="number"
                          placeholder="0.00"
                          value={requestForm.price}
                          onChange={(e) => setRequestForm(prev => ({ ...prev, price: e.target.value }))}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="title">Service Title</Label>
                      <Input
                        id="title"
                        placeholder="Brief description of your needs"
                        value={requestForm.title}
                        onChange={(e) => setRequestForm(prev => ({ ...prev, title: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Detailed Description</Label>
                      <Textarea
                        id="description"
                        placeholder="Describe your service needs in detail..."
                        value={requestForm.description}
                        onChange={(e) => setRequestForm(prev => ({ ...prev, description: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="location">Service Location</Label>
                      <Input
                        id="location"
                        placeholder="Full address where service is needed"
                        value={requestForm.location}
                        onChange={(e) => setRequestForm(prev => ({ ...prev, location: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button type="button" variant="outline" onClick={() => setIsRequestModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={createRequestMutation.isPending}>
                        {createRequestMutation.isPending ? "Creating..." : "Create Request"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              <Button variant="outline" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Service Requests */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Your Service Requests</CardTitle>
                <CardDescription>
                  Track the status of your service requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                {serviceRequests?.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No service requests yet</h3>
                    <p className="text-gray-600 mb-4">Get started by requesting your first service</p>
                    <Button onClick={() => setIsRequestModalOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Request Service
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {serviceRequests?.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-gray-900">{request.title}</h3>
                          <Badge className={getStatusColor(request.status)}>
                            {getStatusIcon(request.status)}
                            <span className="ml-1 capitalize">{request.status.replace('_', ' ')}</span>
                          </Badge>
                        </div>
                        <p className="text-gray-600 text-sm mb-2">{request.description}</p>
                        <div className="flex items-center text-sm text-gray-500 space-x-4">
                          <span className="flex items-center">
                            <MapPin className="h-4 w-4 mr-1" />
                            {request.location}
                          </span>
                          <span>${request.price}</span>
                          <span>{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'Unknown'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Available Services & Technicians */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Available Services</CardTitle>
                <CardDescription>
                  Browse our service categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {services?.map((service) => (
                    <div 
                      key={service.id} 
                      className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                      onClick={() => {
                        setSelectedService(service);
                        setIsViewingTechnicians(true);
                      }}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-gray-900">{service.name}</h4>
                          <p className="text-sm text-gray-600">{service.description}</p>
                        </div>
                        <span className="text-sm font-medium text-blue-600">
                          From ${service.basePrice}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Technicians for Selected Service */}
            {isViewingTechnicians && selectedService && (
              <Card>
                <CardHeader>
                  <CardTitle>Available Technicians</CardTitle>
                  <CardDescription>
                    {selectedService.name} professionals near you
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {technicians?.map((technician) => (
                      <div key={technician.id} className="border rounded-lg p-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{technician.name}</h4>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <span className="flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {technician.location}
                              </span>
                              <span className="flex items-center">
                                <Phone className="h-3 w-3 mr-1" />
                                {technician.phone}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                              {renderStars(technician.rating || "0")}
                              <span className="text-sm text-gray-600">
                                ({technician.totalRatings} reviews)
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}