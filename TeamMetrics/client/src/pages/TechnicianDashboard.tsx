import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  LogOut, Star, Clock, CheckCircle, XCircle, User, MapPin, Phone, 
  DollarSign, Calendar, MessageSquare, ThumbsUp, ThumbsDown 
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ServiceRequest, Rating, User as UserType, Service } from "@shared/schema";

export default function TechnicianDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [ratingData, setRatingData] = useState({ rating: 5, comment: "" });

  // Fetch available service requests (pending ones)
  const { data: availableRequests } = useQuery<ServiceRequest[]>({
    queryKey: ["/api/service-requests", { status: "pending" }],
  });

  // Fetch technician's accepted/in-progress requests
  const { data: myRequests } = useQuery<ServiceRequest[]>({
    queryKey: ["/api/service-requests", { technicianId: user?.id }],
  });

  // Fetch services to get service details
  const { data: services } = useQuery<Service[]>({
    queryKey: ["/api/services"],
  });

  // Fetch ratings received
  const { data: ratings } = useQuery<Rating[]>({
    queryKey: ["/api/ratings", { userId: user?.id }],
  });

  // Accept job mutation
  const acceptJobMutation = useMutation({
    mutationFn: async (requestId: string) => {
      const response = await fetch(`/api/service-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          technicianId: user?.id,
          status: "accepted"
        }),
      });
      if (!response.ok) throw new Error("Failed to accept job");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      toast({ title: "Success", description: "Job accepted successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to accept job.", variant: "destructive" });
    },
  });

  // Update job status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ requestId, status }: { requestId: string; status: string }) => {
      const response = await fetch(`/api/service-requests/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error("Failed to update status");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/service-requests"] });
      toast({ title: "Success", description: "Job status updated successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update job status.", variant: "destructive" });
    },
  });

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

  const renderStars = (rating: number) => {
    return (
      <div className="flex text-yellow-400">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`h-4 w-4 ${i < rating ? "fill-current" : ""}`} />
        ))}
      </div>
    );
  };

  const getServiceName = (serviceId: string) => {
    return services?.find(s => s.id === serviceId)?.name || "Unknown Service";
  };

  const avgRating = ratings && ratings.length > 0 
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : "0.0";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name}!</h1>
              <p className="text-gray-600">Manage your service jobs and grow your business</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="flex items-center text-sm text-gray-600">
                  <Star className="h-4 w-4 text-yellow-400 mr-1" />
                  <span>{avgRating} ({ratings?.length || 0} reviews)</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>{user?.location}</span>
                </div>
              </div>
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
          {/* Available Jobs */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Available Jobs</CardTitle>
                <CardDescription>
                  New service requests in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                {availableRequests?.length === 0 ? (
                  <div className="text-center py-8">
                    <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No available jobs</h3>
                    <p className="text-gray-600">Check back later for new service requests</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {availableRequests?.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">{request.title}</h3>
                            <p className="text-sm text-gray-600">{getServiceName(request.serviceId)}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-green-600">${request.price}</span>
                            <Badge className={getStatusColor(request.status)} style={{ marginLeft: '8px' }}>
                              {getStatusIcon(request.status)}
                              <span className="ml-1 capitalize">{request.status}</span>
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{request.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-500 space-x-4">
                            <span className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {request.location}
                            </span>
                            <span className="flex items-center">
                              <Calendar className="h-4 w-4 mr-1" />
                              {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'Unknown'}
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              size="sm" 
                              onClick={() => acceptJobMutation.mutate(request.id)}
                              disabled={acceptJobMutation.isPending}
                            >
                              <ThumbsUp className="h-4 w-4 mr-1" />
                              Accept
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Jobs */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>My Jobs</CardTitle>
                <CardDescription>
                  Jobs you've accepted and are working on
                </CardDescription>
              </CardHeader>
              <CardContent>
                {myRequests?.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No active jobs</h3>
                    <p className="text-gray-600">Accept jobs from the available list to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myRequests?.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-medium text-gray-900">{request.title}</h3>
                            <p className="text-sm text-gray-600">{getServiceName(request.serviceId)}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-bold text-green-600">${request.price}</span>
                            <Badge className={getStatusColor(request.status)} style={{ marginLeft: '8px' }}>
                              {getStatusIcon(request.status)}
                              <span className="ml-1 capitalize">{request.status.replace('_', ' ')}</span>
                            </Badge>
                          </div>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{request.description}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-500 space-x-4">
                            <span className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {request.location}
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            {request.status === "accepted" && (
                              <Button 
                                size="sm" 
                                onClick={() => updateStatusMutation.mutate({ requestId: request.id, status: "in_progress" })}
                              >
                                Start Job
                              </Button>
                            )}
                            {request.status === "in_progress" && (
                              <Button 
                                size="sm" 
                                onClick={() => updateStatusMutation.mutate({ requestId: request.id, status: "completed" })}
                              >
                                Mark Complete
                              </Button>
                            )}
                            {(request.status === "accepted" || request.status === "in_progress") && (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => updateStatusMutation.mutate({ requestId: request.id, status: "cancelled" })}
                              >
                                Cancel
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Stats & Reviews */}
          <div className="space-y-6">
            {/* Performance Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Total Jobs</span>
                    <span className="text-2xl font-bold text-gray-900">
                      {myRequests?.filter(r => r.status === "completed").length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Average Rating</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl font-bold text-gray-900">{avgRating}</span>
                      <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Total Reviews</span>
                    <span className="text-2xl font-bold text-gray-900">{ratings?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Total Earnings</span>
                    <span className="text-2xl font-bold text-green-600">
                      ${myRequests?.filter(r => r.status === "completed")
                          .reduce((sum, r) => sum + parseFloat(r.price || "0"), 0)
                          .toFixed(2) || "0.00"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recent Reviews */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {ratings?.length === 0 ? (
                  <div className="text-center py-4">
                    <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No reviews yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {ratings?.slice(0, 5).map((rating) => (
                      <div key={rating.id} className="border-b pb-3 last:border-b-0">
                        <div className="flex items-center justify-between mb-1">
                          {renderStars(rating.rating)}
                          <span className="text-xs text-gray-500">
                            {rating.createdAt ? new Date(rating.createdAt).toLocaleDateString() : 'Unknown'}
                          </span>
                        </div>
                        {rating.comment && (
                          <p className="text-sm text-gray-600">{rating.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}