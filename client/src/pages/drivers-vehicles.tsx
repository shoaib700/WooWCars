import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Users, Car, FileText, Plus, Trash2, Edit, ArrowLeft, RefreshCw,
  Check, X, AlertTriangle, Clock, Shield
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
import { useToast } from "@/hooks/use-toast";
import type { Driver, Vehicle, DriverDocument, VehicleDocument, VehicleType } from "@shared/schema";
import { DRIVER_DOCUMENT_TYPES, VEHICLE_DOCUMENT_TYPES, DOCUMENT_STATUS } from "@shared/schema";

const driverSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(1, "Phone is required"),
  email: z.string().email().optional().or(z.literal("")),
  licenseNumber: z.string().min(1, "License number is required"),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  vehiclePlate: z.string().min(1, "Vehicle plate is required"),
  status: z.string().default("available"),
});

const vehicleSchema = z.object({
  driverId: z.string().optional().or(z.literal("")),
  make: z.string().min(1, "Make is required"),
  model: z.string().min(1, "Model is required"),
  year: z.coerce.number().optional(),
  registrationNumber: z.string().min(1, "Registration number is required"),
  color: z.string().optional(),
  vehicleTypeId: z.string().optional().or(z.literal("")),
  status: z.string().default("pending"),
});

const driverDocumentSchema = z.object({
  driverId: z.string().min(1, "Driver is required"),
  documentType: z.string().min(1, "Document type is required"),
  fileName: z.string().optional(),
  fileUrl: z.string().optional(),
  expiryDate: z.string().optional(),
  status: z.string().default("pending"),
});

const vehicleDocumentSchema = z.object({
  vehicleId: z.string().min(1, "Vehicle is required"),
  documentType: z.string().min(1, "Document type is required"),
  fileName: z.string().optional(),
  fileUrl: z.string().optional(),
  expiryDate: z.string().optional(),
  status: z.string().default("pending"),
});

const formatDocumentType = (type: string) => {
  return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

const getExpiryStatus = (expiryDate: Date | string | null | undefined) => {
  if (!expiryDate) return null;
  const expiry = expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
  const now = new Date();
  const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) return { status: 'expired', days: Math.abs(daysUntilExpiry), color: 'bg-red-500/20 text-red-400' };
  if (daysUntilExpiry <= 30) return { status: 'expiring_soon', days: daysUntilExpiry, color: 'bg-amber-500/20 text-amber-400' };
  return { status: 'valid', days: daysUntilExpiry, color: 'bg-green-500/20 text-green-400' };
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'verified': return 'bg-green-500/20 text-green-400';
    case 'pending': return 'bg-amber-500/20 text-amber-400';
    case 'uploaded': return 'bg-blue-500/20 text-blue-400';
    case 'rejected': return 'bg-red-500/20 text-red-400';
    case 'expired': return 'bg-gray-500/20 text-gray-400';
    default: return 'bg-gray-500/20 text-gray-400';
  }
};

export default function DriversVehiclesManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddDriverDoc, setShowAddDriverDoc] = useState(false);
  const [showAddVehicleDoc, setShowAddVehicleDoc] = useState(false);

  const driverForm = useForm<z.infer<typeof driverSchema>>({
    resolver: zodResolver(driverSchema),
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

  const vehicleForm = useForm<z.infer<typeof vehicleSchema>>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      driverId: "",
      make: "",
      model: "",
      registrationNumber: "",
      color: "",
      vehicleTypeId: "",
      status: "pending",
    },
  });

  const driverDocForm = useForm<z.infer<typeof driverDocumentSchema>>({
    resolver: zodResolver(driverDocumentSchema),
    defaultValues: {
      driverId: "",
      documentType: "",
      fileName: "",
      fileUrl: "",
      expiryDate: "",
      status: "pending",
    },
  });

  const vehicleDocForm = useForm<z.infer<typeof vehicleDocumentSchema>>({
    resolver: zodResolver(vehicleDocumentSchema),
    defaultValues: {
      vehicleId: "",
      documentType: "",
      fileName: "",
      fileUrl: "",
      expiryDate: "",
      status: "pending",
    },
  });

  const { data: drivers = [], refetch: refetchDrivers } = useQuery<Driver[]>({
    queryKey: ["/api/drivers"],
    queryFn: async () => {
      const res = await fetch("/api/drivers");
      if (!res.ok) throw new Error("Failed to fetch drivers");
      return res.json();
    },
  });

  const { data: vehicles = [], refetch: refetchVehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
  });

  const { data: vehicleTypes = [] } = useQuery<VehicleType[]>({
    queryKey: ["/api/vehicle-types"],
    queryFn: async () => {
      const res = await fetch("/api/vehicle-types");
      if (!res.ok) throw new Error("Failed to fetch vehicle types");
      return res.json();
    },
  });

  const { data: driverDocuments = [], refetch: refetchDriverDocs } = useQuery<DriverDocument[]>({
    queryKey: ["/api/driver-documents"],
    queryFn: async () => {
      const res = await fetch("/api/driver-documents");
      if (!res.ok) throw new Error("Failed to fetch driver documents");
      return res.json();
    },
  });

  const { data: vehicleDocuments = [], refetch: refetchVehicleDocs } = useQuery<VehicleDocument[]>({
    queryKey: ["/api/vehicle-documents"],
    queryFn: async () => {
      const res = await fetch("/api/vehicle-documents");
      if (!res.ok) throw new Error("Failed to fetch vehicle documents");
      return res.json();
    },
  });

  const createDriverMutation = useMutation({
    mutationFn: async (data: z.infer<typeof driverSchema>) => {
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
      toast({ title: "Driver Added", description: "New driver has been created" });
      setShowAddDriver(false);
      driverForm.reset();
    },
  });

  const deleteDriverMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/drivers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete driver");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
      toast({ title: "Driver Deleted" });
    },
  });

  const createVehicleMutation = useMutation({
    mutationFn: async (data: z.infer<typeof vehicleSchema>) => {
      const payload = {
        ...data,
        driverId: data.driverId || null,
        vehicleTypeId: data.vehicleTypeId || null,
        year: data.year || null,
      };
      const res = await fetch("/api/vehicles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create vehicle");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      toast({ title: "Vehicle Added", description: "New vehicle has been registered" });
      setShowAddVehicle(false);
      vehicleForm.reset();
    },
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/vehicles/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete vehicle");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles"] });
      toast({ title: "Vehicle Deleted" });
    },
  });

  const createDriverDocMutation = useMutation({
    mutationFn: async (data: z.infer<typeof driverDocumentSchema>) => {
      const payload = {
        ...data,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
      };
      const res = await fetch("/api/driver-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create driver document");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/driver-documents"] });
      toast({ title: "Document Record Created" });
      setShowAddDriverDoc(false);
      driverDocForm.reset();
    },
  });

  const createVehicleDocMutation = useMutation({
    mutationFn: async (data: z.infer<typeof vehicleDocumentSchema>) => {
      const payload = {
        ...data,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
      };
      const res = await fetch("/api/vehicle-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create vehicle document");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-documents"] });
      toast({ title: "Document Record Created" });
      setShowAddVehicleDoc(false);
      vehicleDocForm.reset();
    },
  });

  const verifyDriverDocMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/driver-documents/${id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update document status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/driver-documents"] });
      toast({ title: "Document Status Updated" });
    },
  });

  const verifyVehicleDocMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/vehicle-documents/${id}/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update document status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-documents"] });
      toast({ title: "Document Status Updated" });
    },
  });

  const deleteDriverDocMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/driver-documents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete document");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/driver-documents"] });
      toast({ title: "Document Deleted" });
    },
  });

  const deleteVehicleDocMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/vehicle-documents/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete document");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-documents"] });
      toast({ title: "Document Deleted" });
    },
  });

  const getDriverName = (id: string) => drivers.find(d => d.id === id)?.name || "Unknown";
  const getVehicleInfo = (id: string) => {
    const vehicle = vehicles.find(v => v.id === id);
    return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber})` : "Unknown";
  };

  const alertCount = [...driverDocuments, ...vehicleDocuments].filter(doc => {
    const expiry = getExpiryStatus(doc.expiryDate);
    return expiry && (expiry.status === 'expired' || expiry.status === 'expiring_soon');
  }).length;

  const refreshAll = () => {
    refetchDrivers();
    refetchVehicles();
    refetchDriverDocs();
    refetchVehicleDocs();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Drivers & Vehicles</h1>
                <p className="text-sm text-white/60">TFL Compliance Management</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {alertCount > 0 && (
                <Badge className="bg-red-500/20 text-red-400" data-testid="badge-alerts">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {alertCount} Alerts
                </Badge>
              )}
              <Button 
                variant="outline" 
                size="sm"
                onClick={refreshAll}
                className="border-white/10 hover:bg-white/10"
                data-testid="button-refresh"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = "/admin"}
                className="border-white/10 hover:bg-white/10"
                data-testid="button-back"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dispatch
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <Tabs defaultValue="drivers" className="space-y-4">
          <TabsList className="bg-white/5 border border-white/10 flex-wrap">
            <TabsTrigger value="drivers" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-drivers">
              <Users className="w-4 h-4 mr-2" /> Drivers
            </TabsTrigger>
            <TabsTrigger value="vehicles" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-vehicles">
              <Car className="w-4 h-4 mr-2" /> Vehicles
            </TabsTrigger>
            <TabsTrigger value="driver-docs" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-driver-docs">
              <FileText className="w-4 h-4 mr-2" /> Driver Documents
            </TabsTrigger>
            <TabsTrigger value="vehicle-docs" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-vehicle-docs">
              <Shield className="w-4 h-4 mr-2" /> Vehicle Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="drivers" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Registered Drivers</h2>
              <Dialog open={showAddDriver} onOpenChange={setShowAddDriver}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-driver">
                    <Plus className="w-4 h-4 mr-2" /> Add Driver
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Driver</DialogTitle>
                  </DialogHeader>
                  <Form {...driverForm}>
                    <form onSubmit={driverForm.handleSubmit((data) => createDriverMutation.mutate(data))} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={driverForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Full Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Smith" className="bg-white/5 border-white/10" data-testid="input-driver-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={driverForm.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="+44 7700 900000" className="bg-white/5 border-white/10" data-testid="input-driver-phone" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={driverForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email (optional)</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="john@example.com" className="bg-white/5 border-white/10" data-testid="input-driver-email" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={driverForm.control}
                          name="licenseNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>TFL License Number</FormLabel>
                              <FormControl>
                                <Input placeholder="PHV-123456" className="bg-white/5 border-white/10" data-testid="input-driver-license" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={driverForm.control}
                          name="vehicleType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Vehicle Type</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driver-vehicletype">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  <SelectItem value="saloon">Saloon</SelectItem>
                                  <SelectItem value="estate">Estate</SelectItem>
                                  <SelectItem value="mpv">MPV</SelectItem>
                                  <SelectItem value="executive">Executive</SelectItem>
                                  <SelectItem value="luxury">Luxury</SelectItem>
                                  <SelectItem value="minibus">Minibus</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={driverForm.control}
                          name="vehiclePlate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Vehicle Plate</FormLabel>
                              <FormControl>
                                <Input placeholder="AB12 CDE" className="bg-white/5 border-white/10" data-testid="input-driver-plate" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={driverForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driver-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  <SelectItem value="available">Available</SelectItem>
                                  <SelectItem value="busy">Busy</SelectItem>
                                  <SelectItem value="offline">Offline</SelectItem>
                                </SelectContent>
                              </Select>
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

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {drivers.map((driver) => {
                const driverDocs = driverDocuments.filter(d => d.driverId === driver.id);
                const hasExpiry = driverDocs.some(doc => {
                  const expiry = getExpiryStatus(doc.expiryDate);
                  return expiry && (expiry.status === 'expired' || expiry.status === 'expiring_soon');
                });
                
                return (
                  <Card key={driver.id} className={`bg-white/5 border-white/10 ${hasExpiry ? 'border-l-4 border-l-amber-500' : ''}`} data-testid={`card-driver-${driver.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{driver.name}</h3>
                          <p className="text-sm text-white/60">{driver.phone}</p>
                        </div>
                        <Badge className={
                          driver.status === 'available' ? 'bg-green-500/20 text-green-400' :
                          driver.status === 'busy' ? 'bg-amber-500/20 text-amber-400' :
                          'bg-gray-500/20 text-gray-400'
                        }>
                          {driver.status}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm mb-3">
                        <div className="flex justify-between">
                          <span className="text-white/60">License:</span>
                          <span className="text-white">{driver.licenseNumber}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Vehicle:</span>
                          <span className="text-white">{driver.vehicleType} - {driver.vehiclePlate}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Rating:</span>
                          <span className="text-white">{driver.rating} ★ ({driver.totalTrips} trips)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Documents:</span>
                          <span className="text-white">{driverDocs.filter(d => d.status === 'verified').length}/{DRIVER_DOCUMENT_TYPES.length}</span>
                        </div>
                      </div>
                      {hasExpiry && (
                        <div className="flex items-center gap-1 text-amber-400 text-sm mb-2">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Document attention needed</span>
                        </div>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="w-full border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteDriverMutation.mutate(driver.id)}
                        data-testid={`button-delete-driver-${driver.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              {drivers.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/60">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No drivers registered yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="vehicles" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Registered Vehicles</h2>
              <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-vehicle">
                    <Plus className="w-4 h-4 mr-2" /> Add Vehicle
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Vehicle</DialogTitle>
                  </DialogHeader>
                  <Form {...vehicleForm}>
                    <form onSubmit={vehicleForm.handleSubmit((data) => createVehicleMutation.mutate(data))} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="make"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Make</FormLabel>
                              <FormControl>
                                <Input placeholder="Toyota" className="bg-white/5 border-white/10" data-testid="input-vehicle-make" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="model"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Model</FormLabel>
                              <FormControl>
                                <Input placeholder="Prius" className="bg-white/5 border-white/10" data-testid="input-vehicle-model" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="registrationNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Registration Number</FormLabel>
                              <FormControl>
                                <Input placeholder="AB12 CDE" className="bg-white/5 border-white/10" data-testid="input-vehicle-reg" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="year"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Year</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="2023" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="color"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Color</FormLabel>
                              <FormControl>
                                <Input placeholder="Black" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicle-status">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="active">Active</SelectItem>
                                  <SelectItem value="maintenance">Maintenance</SelectItem>
                                  <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={vehicleForm.control}
                        name="driverId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Assign to Driver (optional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicle-driver">
                                  <SelectValue placeholder="Select driver" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                <SelectItem value="">None</SelectItem>
                                {drivers.map((driver) => (
                                  <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={vehicleForm.control}
                        name="vehicleTypeId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vehicle Type Category (optional)</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicle-typeid">
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                <SelectItem value="">None</SelectItem>
                                {vehicleTypes.map((vt) => (
                                  <SelectItem key={vt.id} value={vt.id}>{vt.displayName}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createVehicleMutation.isPending}
                        data-testid="button-submit-vehicle"
                      >
                        {createVehicleMutation.isPending ? "Adding..." : "Add Vehicle"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicles.map((vehicle) => {
                const vehicleDocs = vehicleDocuments.filter(d => d.vehicleId === vehicle.id);
                const hasExpiry = vehicleDocs.some(doc => {
                  const expiry = getExpiryStatus(doc.expiryDate);
                  return expiry && (expiry.status === 'expired' || expiry.status === 'expiring_soon');
                });
                
                return (
                  <Card key={vehicle.id} className={`bg-white/5 border-white/10 ${hasExpiry ? 'border-l-4 border-l-amber-500' : ''}`} data-testid={`card-vehicle-${vehicle.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{vehicle.make} {vehicle.model}</h3>
                          <p className="text-sm text-white/60">{vehicle.registrationNumber}</p>
                        </div>
                        <Badge className={
                          vehicle.status === 'active' ? 'bg-green-500/20 text-green-400' :
                          vehicle.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                          vehicle.status === 'maintenance' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-gray-500/20 text-gray-400'
                        }>
                          {vehicle.status}
                        </Badge>
                      </div>
                      <div className="space-y-1 text-sm mb-3">
                        {vehicle.year && (
                          <div className="flex justify-between">
                            <span className="text-white/60">Year:</span>
                            <span className="text-white">{vehicle.year}</span>
                          </div>
                        )}
                        {vehicle.color && (
                          <div className="flex justify-between">
                            <span className="text-white/60">Color:</span>
                            <span className="text-white">{vehicle.color}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-white/60">Driver:</span>
                          <span className="text-white">{vehicle.driverId ? getDriverName(vehicle.driverId) : 'Unassigned'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/60">Documents:</span>
                          <span className="text-white">{vehicleDocs.filter(d => d.status === 'verified').length}/{VEHICLE_DOCUMENT_TYPES.length}</span>
                        </div>
                      </div>
                      {hasExpiry && (
                        <div className="flex items-center gap-1 text-amber-400 text-sm mb-2">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Document attention needed</span>
                        </div>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="w-full border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
                        data-testid={`button-delete-vehicle-${vehicle.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
              {vehicles.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/60">
                  <Car className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No vehicles registered yet</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="driver-docs" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Driver Documents (TFL Compliance)</h2>
              <Dialog open={showAddDriverDoc} onOpenChange={setShowAddDriverDoc}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-driver-doc">
                    <Plus className="w-4 h-4 mr-2" /> Add Document Record
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Driver Document Record</DialogTitle>
                  </DialogHeader>
                  <Form {...driverDocForm}>
                    <form onSubmit={driverDocForm.handleSubmit((data) => createDriverDocMutation.mutate(data))} className="space-y-4 mt-4">
                      <FormField
                        control={driverDocForm.control}
                        name="driverId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Driver</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driverdoc-driver">
                                  <SelectValue placeholder="Select driver" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {drivers.map((driver) => (
                                  <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={driverDocForm.control}
                        name="documentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Document Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driverdoc-type">
                                  <SelectValue placeholder="Select document type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {DRIVER_DOCUMENT_TYPES.map((type) => (
                                  <SelectItem key={type} value={type}>{formatDocumentType(type)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={driverDocForm.control}
                        name="expiryDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Date (optional)</FormLabel>
                            <FormControl>
                              <Input type="date" className="bg-white/5 border-white/10" data-testid="input-driverdoc-expiry" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={driverDocForm.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driverdoc-status">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {DOCUMENT_STATUS.map((status) => (
                                  <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createDriverDocMutation.isPending}
                        data-testid="button-submit-driver-doc"
                      >
                        {createDriverDocMutation.isPending ? "Adding..." : "Add Document Record"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Driver</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Document Type</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Expiry</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {driverDocuments.map((doc) => {
                    const expiryInfo = getExpiryStatus(doc.expiryDate);
                    return (
                      <tr key={doc.id} className="border-b border-white/5 hover:bg-white/5" data-testid={`row-driver-doc-${doc.id}`}>
                        <td className="py-3 px-4 text-white">{getDriverName(doc.driverId)}</td>
                        <td className="py-3 px-4 text-white">{formatDocumentType(doc.documentType)}</td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusBadge(doc.status)}>{doc.status}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          {doc.expiryDate ? (
                            <div className="flex items-center gap-2">
                              <span className="text-white">{new Date(doc.expiryDate).toLocaleDateString()}</span>
                              {expiryInfo && (
                                <Badge className={expiryInfo.color}>
                                  {expiryInfo.status === 'expired' ? (
                                    <><AlertTriangle className="w-3 h-3 mr-1" /> Expired</>
                                  ) : expiryInfo.status === 'expiring_soon' ? (
                                    <><Clock className="w-3 h-3 mr-1" /> {expiryInfo.days}d</>
                                  ) : null}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-white/40">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            {doc.status !== 'verified' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                                onClick={() => verifyDriverDocMutation.mutate({ id: doc.id, status: 'verified' })}
                                data-testid={`button-verify-driver-doc-${doc.id}`}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                            )}
                            {doc.status !== 'rejected' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                onClick={() => verifyDriverDocMutation.mutate({ id: doc.id, status: 'rejected' })}
                                data-testid={`button-reject-driver-doc-${doc.id}`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-white/10 text-white/60 hover:bg-white/10"
                              onClick={() => deleteDriverDocMutation.mutate(doc.id)}
                              data-testid={`button-delete-driver-doc-${doc.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {driverDocuments.length === 0 && (
                <div className="text-center py-12 text-white/60">
                  <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No driver documents recorded</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="vehicle-docs" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Vehicle Documents (TFL Compliance)</h2>
              <Dialog open={showAddVehicleDoc} onOpenChange={setShowAddVehicleDoc}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-vehicle-doc">
                    <Plus className="w-4 h-4 mr-2" /> Add Document Record
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Vehicle Document Record</DialogTitle>
                  </DialogHeader>
                  <Form {...vehicleDocForm}>
                    <form onSubmit={vehicleDocForm.handleSubmit((data) => createVehicleDocMutation.mutate(data))} className="space-y-4 mt-4">
                      <FormField
                        control={vehicleDocForm.control}
                        name="vehicleId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Vehicle</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicledoc-vehicle">
                                  <SelectValue placeholder="Select vehicle" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {vehicles.map((vehicle) => (
                                  <SelectItem key={vehicle.id} value={vehicle.id}>
                                    {vehicle.make} {vehicle.model} ({vehicle.registrationNumber})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={vehicleDocForm.control}
                        name="documentType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Document Type</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicledoc-type">
                                  <SelectValue placeholder="Select document type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {VEHICLE_DOCUMENT_TYPES.map((type) => (
                                  <SelectItem key={type} value={type}>{formatDocumentType(type)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={vehicleDocForm.control}
                        name="expiryDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry Date (optional)</FormLabel>
                            <FormControl>
                              <Input type="date" className="bg-white/5 border-white/10" data-testid="input-vehicledoc-expiry" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={vehicleDocForm.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-vehicledoc-status">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                {DOCUMENT_STATUS.map((status) => (
                                  <SelectItem key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createVehicleDocMutation.isPending}
                        data-testid="button-submit-vehicle-doc"
                      >
                        {createVehicleDocMutation.isPending ? "Adding..." : "Add Document Record"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Vehicle</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Document Type</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Expiry</th>
                    <th className="text-left py-3 px-4 text-white/60 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicleDocuments.map((doc) => {
                    const expiryInfo = getExpiryStatus(doc.expiryDate);
                    return (
                      <tr key={doc.id} className="border-b border-white/5 hover:bg-white/5" data-testid={`row-vehicle-doc-${doc.id}`}>
                        <td className="py-3 px-4 text-white">{getVehicleInfo(doc.vehicleId)}</td>
                        <td className="py-3 px-4 text-white">{formatDocumentType(doc.documentType)}</td>
                        <td className="py-3 px-4">
                          <Badge className={getStatusBadge(doc.status)}>{doc.status}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          {doc.expiryDate ? (
                            <div className="flex items-center gap-2">
                              <span className="text-white">{new Date(doc.expiryDate).toLocaleDateString()}</span>
                              {expiryInfo && (
                                <Badge className={expiryInfo.color}>
                                  {expiryInfo.status === 'expired' ? (
                                    <><AlertTriangle className="w-3 h-3 mr-1" /> Expired</>
                                  ) : expiryInfo.status === 'expiring_soon' ? (
                                    <><Clock className="w-3 h-3 mr-1" /> {expiryInfo.days}d</>
                                  ) : null}
                                </Badge>
                              )}
                            </div>
                          ) : (
                            <span className="text-white/40">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            {doc.status !== 'verified' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                                onClick={() => verifyVehicleDocMutation.mutate({ id: doc.id, status: 'verified' })}
                                data-testid={`button-verify-vehicle-doc-${doc.id}`}
                              >
                                <Check className="w-4 h-4" />
                              </Button>
                            )}
                            {doc.status !== 'rejected' && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                onClick={() => verifyVehicleDocMutation.mutate({ id: doc.id, status: 'rejected' })}
                                data-testid={`button-reject-vehicle-doc-${doc.id}`}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-white/10 text-white/60 hover:bg-white/10"
                              onClick={() => deleteVehicleDocMutation.mutate(doc.id)}
                              data-testid={`button-delete-vehicle-doc-${doc.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {vehicleDocuments.length === 0 && (
                <div className="text-center py-12 text-white/60">
                  <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No vehicle documents recorded</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
