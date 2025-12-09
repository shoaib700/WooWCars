import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { 
  Car, Users, Clock, MapPin, Phone, Mail, Plane, 
  CheckCircle2, XCircle, AlertCircle, RefreshCw,
  ChevronDown, Filter, Search, UserPlus, Truck, PoundSterling
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";

import { useToast } from "@/hooks/use-toast";
import type { Booking, Driver } from "@shared/schema";

const addDriverSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email().optional().or(z.literal("")),
  licenseNumber: z.string().min(5, "License number required"),
  vehicleType: z.string().min(1, "Vehicle type required"),
  vehiclePlate: z.string().min(2, "Vehicle plate required"),
  status: z.string().default("available"),
});

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  assigned: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  in_progress: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
};

const driverStatusColors: Record<string, string> = {
  available: "bg-green-500/20 text-green-400 border-green-500/30",
  busy: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  offline: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showAddDriver, setShowAddDriver] = useState(false);

  const driverForm = useForm<z.infer<typeof addDriverSchema>>({
    resolver: zodResolver(addDriverSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      licenseNumber: "",
      vehicleType: "saloon",
      vehiclePlate: "",
      status: "available",
    },
  });

  const { data: bookings = [], isLoading: bookingsLoading, refetch: refetchBookings } = useQuery<Booking[]>({
    queryKey: ["/api/bookings"],
    queryFn: async () => {
      const res = await fetch("/api/bookings");
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: drivers = [], isLoading: driversLoading, refetch: refetchDrivers } = useQuery<Driver[]>({
    queryKey: ["/api/drivers"],
    queryFn: async () => {
      const res = await fetch("/api/drivers");
      if (!res.ok) throw new Error("Failed to fetch drivers");
      return res.json();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Status Updated", description: "Booking status has been updated" });
    },
  });

  const assignDriverMutation = useMutation({
    mutationFn: async ({ bookingId, driverId }: { bookingId: string; driverId: string }) => {
      const res = await fetch(`/api/bookings/${bookingId}/assign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ driverId }),
      });
      if (!res.ok) throw new Error("Failed to assign driver");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      toast({ title: "Driver Assigned", description: "Driver has been assigned to this booking" });
      setSelectedBooking(null);
    },
  });

  const createDriverMutation = useMutation({
    mutationFn: async (data: z.infer<typeof addDriverSchema>) => {
      const res = await fetch("/api/drivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create driver");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      toast({ title: "Driver Added", description: "New driver has been registered" });
      setShowAddDriver(false);
      driverForm.reset();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const updateDriverStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/drivers/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update driver status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      toast({ title: "Status Updated", description: "Driver status has been updated" });
    },
  });

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = 
      booking.bookingRef?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerPhone?.includes(searchTerm);
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    inProgress: bookings.filter(b => b.status === "in_progress" || b.status === "assigned").length,
    completed: bookings.filter(b => b.status === "completed").length,
  };

  const availableDrivers = drivers.filter(d => d.status === "available");

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Truck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Dispatch Dashboard</h1>
                <p className="text-sm text-white/60">London Transfer Network</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => { refetchBookings(); refetchDrivers(); }}
                className="border-white/10 hover:bg-white/10"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/admin/pricing"}
                className="border-white/10 hover:bg-white/10"
              >
                <PoundSterling className="w-4 h-4 mr-2" /> Pricing
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/"}
                className="border-white/10 hover:bg-white/10"
              >
                Back to Site
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <div className="text-sm text-white/60">Total Bookings</div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-500/10 border-yellow-500/20">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-400">{stats.pending}</div>
              <div className="text-sm text-yellow-400/60">Pending</div>
            </CardContent>
          </Card>
          <Card className="bg-blue-500/10 border-blue-500/20">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-400">{stats.confirmed}</div>
              <div className="text-sm text-blue-400/60">Confirmed</div>
            </CardContent>
          </Card>
          <Card className="bg-orange-500/10 border-orange-500/20">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-orange-400">{stats.inProgress}</div>
              <div className="text-sm text-orange-400/60">In Progress</div>
            </CardContent>
          </Card>
          <Card className="bg-green-500/10 border-green-500/20">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-400">{stats.completed}</div>
              <div className="text-sm text-green-400/60">Completed</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList className="bg-white/5 border border-white/10">
            <TabsTrigger value="bookings" className="data-[state=active]:bg-primary data-[state=active]:text-black">
              Bookings
            </TabsTrigger>
            <TabsTrigger value="drivers" className="data-[state=active]:bg-primary data-[state=active]:text-black">
              Drivers ({drivers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <Input
                  placeholder="Search by reference, name or phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/5 border-white/10 text-white"
                  data-testid="input-search-bookings"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-48 bg-white/5 border-white/10 text-white" data-testid="select-status-filter">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-zinc-800">
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {bookingsLoading ? (
              <div className="text-center py-12 text-white/60">Loading bookings...</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-12 text-white/60">
                {searchTerm || statusFilter !== "all" ? "No bookings match your filters" : "No bookings yet"}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((booking) => (
                  <Card key={booking.id} className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors" data-testid={`card-booking-${booking.id}`}>
                    <CardContent className="p-4">
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <span className="font-mono text-primary font-bold">{booking.bookingRef}</span>
                            <Badge className={statusColors[booking.status || "pending"]}>
                              {booking.status}
                            </Badge>
                            {booking.flightNumber && (
                              <Badge variant="outline" className="border-white/20 text-white/60">
                                <Plane className="w-3 h-3 mr-1" /> {booking.flightNumber}
                              </Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2 text-white/80">
                              <Users className="w-4 h-4 text-primary" />
                              {booking.customerName}
                            </div>
                            <div className="flex items-center gap-2 text-white/60">
                              <Phone className="w-4 h-4" />
                              {booking.customerPhone}
                            </div>
                            <div className="flex items-center gap-2 text-white/60">
                              <MapPin className="w-4 h-4 text-green-400" />
                              {booking.pickupAddress}
                            </div>
                            <div className="flex items-center gap-2 text-white/60">
                              <MapPin className="w-4 h-4 text-red-400" />
                              {booking.dropoffAddress}
                            </div>
                            <div className="flex items-center gap-2 text-white/60">
                              <Clock className="w-4 h-4" />
                              {booking.pickupDate ? format(new Date(booking.pickupDate), "PPp") : "N/A"}
                            </div>
                            <div className="flex items-center gap-2 text-white/60">
                              <Car className="w-4 h-4" />
                              {booking.vehicleType} • £{booking.price}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {booking.status === "pending" && (
                            <>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                                onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "confirmed" })}
                                data-testid={`button-confirm-${booking.id}`}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" /> Confirm
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "cancelled" })}
                                data-testid={`button-cancel-${booking.id}`}
                              >
                                <XCircle className="w-4 h-4 mr-1" /> Cancel
                              </Button>
                            </>
                          )}
                          
                          {booking.status === "confirmed" && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  size="sm" 
                                  className="bg-primary text-black hover:bg-primary/90"
                                  onClick={() => setSelectedBooking(booking)}
                                  data-testid={`button-assign-${booking.id}`}
                                >
                                  <UserPlus className="w-4 h-4 mr-1" /> Assign Driver
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                                <DialogHeader>
                                  <DialogTitle>Assign Driver to {booking.bookingRef}</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-3 mt-4">
                                  {availableDrivers.length === 0 ? (
                                    <p className="text-white/60 text-center py-4">No available drivers</p>
                                  ) : (
                                    availableDrivers.map((driver) => (
                                      <div 
                                        key={driver.id}
                                        className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
                                        onClick={() => assignDriverMutation.mutate({ bookingId: booking.id, driverId: driver.id })}
                                        data-testid={`button-select-driver-${driver.id}`}
                                      >
                                        <div>
                                          <div className="font-medium">{driver.name}</div>
                                          <div className="text-sm text-white/60">
                                            {driver.vehicleType} • {driver.vehiclePlate}
                                          </div>
                                        </div>
                                        <Badge className={driverStatusColors[driver.status || "available"]}>
                                          {driver.status}
                                        </Badge>
                                      </div>
                                    ))
                                  )}
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}

                          {booking.status === "assigned" && (
                            <Button 
                              size="sm" 
                              className="bg-orange-500 text-white hover:bg-orange-600"
                              onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "in_progress" })}
                              data-testid={`button-start-${booking.id}`}
                            >
                              Start Trip
                            </Button>
                          )}

                          {booking.status === "in_progress" && (
                            <Button 
                              size="sm" 
                              className="bg-green-500 text-white hover:bg-green-600"
                              onClick={() => updateStatusMutation.mutate({ id: booking.id, status: "completed" })}
                              data-testid={`button-complete-${booking.id}`}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" /> Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="drivers" className="space-y-4">
            <div className="flex justify-end">
              <Dialog open={showAddDriver} onOpenChange={setShowAddDriver}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-driver">
                    <UserPlus className="w-4 h-4 mr-2" /> Add Driver
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add New Driver</DialogTitle>
                  </DialogHeader>
                  <Form {...driverForm}>
                    <form onSubmit={driverForm.handleSubmit((data) => createDriverMutation.mutate(data))} className="space-y-4 mt-4">
                      <FormField
                        control={driverForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Smith" className="bg-white/5 border-white/10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={driverForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="07123 456789" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={driverForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="john@email.com" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={driverForm.control}
                        name="licenseNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>License Number</FormLabel>
                            <FormControl>
                              <Input placeholder="SMITH123456AB9CD" className="bg-white/5 border-white/10" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={driverForm.control}
                          name="vehicleType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Vehicle Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  <SelectItem value="saloon">Saloon</SelectItem>
                                  <SelectItem value="estate">Estate</SelectItem>
                                  <SelectItem value="executive">Executive</SelectItem>
                                  <SelectItem value="mpv">MPV</SelectItem>
                                  <SelectItem value="minibus">Minibus</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={driverForm.control}
                          name="vehiclePlate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Vehicle Plate</FormLabel>
                              <FormControl>
                                <Input placeholder="AB12 CDE" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createDriverMutation.isPending}
                        data-testid="button-submit-driver"
                      >
                        {createDriverMutation.isPending ? "Adding..." : "Add Driver"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            {driversLoading ? (
              <div className="text-center py-12 text-white/60">Loading drivers...</div>
            ) : drivers.length === 0 ? (
              <div className="text-center py-12 text-white/60">
                <Truck className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No drivers registered yet</p>
                <p className="text-sm mt-2">Click "Add Driver" to register your first driver</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {drivers.map((driver) => (
                  <Card key={driver.id} className="bg-white/5 border-white/10" data-testid={`card-driver-${driver.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{driver.name}</h3>
                          <p className="text-sm text-white/60">{driver.vehicleType}</p>
                        </div>
                        <Badge className={driverStatusColors[driver.status || "available"]}>
                          {driver.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-white/60">
                          <Phone className="w-4 h-4" /> {driver.phone}
                        </div>
                        {driver.email && (
                          <div className="flex items-center gap-2 text-white/60">
                            <Mail className="w-4 h-4" /> {driver.email}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-white/60">
                          <Car className="w-4 h-4" /> {driver.vehiclePlate}
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10">
                        <div className="text-sm">
                          <span className="text-primary font-bold">{driver.rating || "5.00"}</span>
                          <span className="text-white/40"> rating</span>
                        </div>
                        <div className="text-sm text-white/60">
                          {driver.totalTrips || 0} trips
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        <Select 
                          value={driver.status || "available"} 
                          onValueChange={(status) => updateDriverStatusMutation.mutate({ id: driver.id, status })}
                        >
                          <SelectTrigger className="flex-1 bg-white/5 border-white/10 text-sm h-8" data-testid={`select-driver-status-${driver.id}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            <SelectItem value="available">Available</SelectItem>
                            <SelectItem value="busy">Busy</SelectItem>
                            <SelectItem value="offline">Offline</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
