import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Car, PoundSterling, MapPin, Tag, Plus, Trash2, Edit, ArrowLeft, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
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
import type { VehicleType, MileageRate, PostcodeZone, PostcodePrice, Promotion } from "@shared/schema";

const vehicleTypeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  displayName: z.string().min(1, "Display name is required"),
  description: z.string().optional(),
  maxPassengers: z.coerce.number().min(1),
  maxLuggage: z.coerce.number().min(0),
  basePrice: z.string().min(1, "Base price is required"),
  pricePerMile: z.string().min(1, "Price per mile is required"),
  perPassengerSurcharge: z.string().optional(),
  perLuggageSurcharge: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().default(0),
});

const mileageRateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  ratePerMile: z.string().min(1, "Rate per mile is required"),
  minimumFare: z.string().min(1, "Minimum fare is required"),
  isActive: z.boolean().default(true),
});

const postcodeZoneSchema = z.object({
  zoneName: z.string().min(1, "Zone name is required"),
  postcodePrefix: z.string().min(1, "Postcode prefix is required"),
  description: z.string().optional(),
});

const postcodePriceSchema = z.object({
  fromZoneId: z.string().min(1, "From zone is required"),
  toZoneId: z.string().min(1, "To zone is required"),
  basePrice: z.string().min(1, "Base price is required"),
  isActive: z.boolean().default(true),
});

const promotionSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 characters"),
  description: z.string().optional(),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.string().min(1, "Discount value is required"),
  minBookingAmount: z.string().optional(),
  maxUses: z.coerce.number().optional(),
  validFrom: z.string().optional(),
  validTo: z.string().optional(),
  isActive: z.boolean().default(true),
});

export default function PricingManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddMileage, setShowAddMileage] = useState(false);
  const [showAddZone, setShowAddZone] = useState(false);
  const [showAddPrice, setShowAddPrice] = useState(false);
  const [showAddPromo, setShowAddPromo] = useState(false);

  const vehicleForm = useForm<z.infer<typeof vehicleTypeSchema>>({
    resolver: zodResolver(vehicleTypeSchema),
    defaultValues: {
      name: "",
      displayName: "",
      description: "",
      maxPassengers: 4,
      maxLuggage: 2,
      basePrice: "25.00",
      pricePerMile: "2.50",
      perPassengerSurcharge: "0.00",
      perLuggageSurcharge: "0.00",
      isActive: true,
      sortOrder: 0,
    },
  });

  const mileageForm = useForm<z.infer<typeof mileageRateSchema>>({
    resolver: zodResolver(mileageRateSchema),
    defaultValues: {
      name: "",
      ratePerMile: "2.00",
      minimumFare: "15.00",
      isActive: true,
    },
  });

  const zoneForm = useForm<z.infer<typeof postcodeZoneSchema>>({
    resolver: zodResolver(postcodeZoneSchema),
    defaultValues: {
      zoneName: "",
      postcodePrefix: "",
      description: "",
    },
  });

  const priceForm = useForm<z.infer<typeof postcodePriceSchema>>({
    resolver: zodResolver(postcodePriceSchema),
    defaultValues: {
      fromZoneId: "",
      toZoneId: "",
      basePrice: "50.00",
      isActive: true,
    },
  });

  const promoForm = useForm<z.infer<typeof promotionSchema>>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      code: "",
      description: "",
      discountType: "percentage",
      discountValue: "10",
      minBookingAmount: "0",
      isActive: true,
    },
  });

  const { data: vehicleTypes = [], refetch: refetchVehicles } = useQuery<VehicleType[]>({
    queryKey: ["/api/vehicle-types"],
    queryFn: async () => {
      const res = await fetch("/api/vehicle-types");
      if (!res.ok) throw new Error("Failed to fetch vehicle types");
      return res.json();
    },
  });

  const { data: mileageRates = [], refetch: refetchMileage } = useQuery<MileageRate[]>({
    queryKey: ["/api/mileage-rates"],
    queryFn: async () => {
      const res = await fetch("/api/mileage-rates");
      if (!res.ok) throw new Error("Failed to fetch mileage rates");
      return res.json();
    },
  });

  const { data: postcodeZones = [], refetch: refetchZones } = useQuery<PostcodeZone[]>({
    queryKey: ["/api/postcode-zones"],
    queryFn: async () => {
      const res = await fetch("/api/postcode-zones");
      if (!res.ok) throw new Error("Failed to fetch postcode zones");
      return res.json();
    },
  });

  const { data: postcodePrices = [], refetch: refetchPrices } = useQuery<PostcodePrice[]>({
    queryKey: ["/api/postcode-prices"],
    queryFn: async () => {
      const res = await fetch("/api/postcode-prices");
      if (!res.ok) throw new Error("Failed to fetch postcode prices");
      return res.json();
    },
  });

  const { data: promotions = [], refetch: refetchPromos } = useQuery<Promotion[]>({
    queryKey: ["/api/promotions"],
    queryFn: async () => {
      const res = await fetch("/api/promotions");
      if (!res.ok) throw new Error("Failed to fetch promotions");
      return res.json();
    },
  });

  const createVehicleMutation = useMutation({
    mutationFn: async (data: z.infer<typeof vehicleTypeSchema>) => {
      const res = await fetch("/api/vehicle-types", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create vehicle type");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-types"] });
      toast({ title: "Vehicle Type Added", description: "New vehicle type has been created" });
      setShowAddVehicle(false);
      vehicleForm.reset();
    },
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/vehicle-types/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete vehicle type");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-types"] });
      toast({ title: "Vehicle Type Deleted" });
    },
  });

  const createMileageMutation = useMutation({
    mutationFn: async (data: z.infer<typeof mileageRateSchema>) => {
      const res = await fetch("/api/mileage-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create mileage rate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mileage-rates"] });
      toast({ title: "Mileage Rate Added" });
      setShowAddMileage(false);
      mileageForm.reset();
    },
  });

  const deleteMileageMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/mileage-rates/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete mileage rate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mileage-rates"] });
      toast({ title: "Mileage Rate Deleted" });
    },
  });

  const createZoneMutation = useMutation({
    mutationFn: async (data: z.infer<typeof postcodeZoneSchema>) => {
      const res = await fetch("/api/postcode-zones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create postcode zone");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/postcode-zones"] });
      toast({ title: "Postcode Zone Added" });
      setShowAddZone(false);
      zoneForm.reset();
    },
  });

  const deleteZoneMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/postcode-zones/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete postcode zone");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/postcode-zones"] });
      toast({ title: "Postcode Zone Deleted" });
    },
  });

  const createPriceMutation = useMutation({
    mutationFn: async (data: z.infer<typeof postcodePriceSchema>) => {
      const res = await fetch("/api/postcode-prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create postcode price");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/postcode-prices"] });
      toast({ title: "Postcode Price Added" });
      setShowAddPrice(false);
      priceForm.reset();
    },
  });

  const deletePriceMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/postcode-prices/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete postcode price");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/postcode-prices"] });
      toast({ title: "Postcode Price Deleted" });
    },
  });

  const createPromoMutation = useMutation({
    mutationFn: async (data: z.infer<typeof promotionSchema>) => {
      const res = await fetch("/api/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create promotion");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({ title: "Promotion Created" });
      setShowAddPromo(false);
      promoForm.reset();
    },
  });

  const deletePromoMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/promotions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete promotion");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/promotions"] });
      toast({ title: "Promotion Deleted" });
    },
  });

  const getZoneName = (id: string) => {
    const zone = postcodeZones.find(z => z.id === id);
    return zone?.zoneName || "Unknown";
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <PoundSterling className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Pricing Management</h1>
                <p className="text-sm text-white/60">London Transfer Network</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => { refetchVehicles(); refetchMileage(); refetchZones(); refetchPrices(); refetchPromos(); }}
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
        <Tabs defaultValue="vehicles" className="space-y-4">
          <TabsList className="bg-white/5 border border-white/10 flex-wrap">
            <TabsTrigger value="vehicles" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-vehicles">
              <Car className="w-4 h-4 mr-2" /> Vehicles
            </TabsTrigger>
            <TabsTrigger value="mileage" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-mileage">
              <MapPin className="w-4 h-4 mr-2" /> Mileage Rates
            </TabsTrigger>
            <TabsTrigger value="postcodes" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-postcodes">
              <MapPin className="w-4 h-4 mr-2" /> Postcodes
            </TabsTrigger>
            <TabsTrigger value="promotions" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-promotions">
              <Tag className="w-4 h-4 mr-2" /> Promotions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="vehicles" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Vehicle Types & Pricing</h2>
              <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-vehicle">
                    <Plus className="w-4 h-4 mr-2" /> Add Vehicle Type
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add Vehicle Type</DialogTitle>
                  </DialogHeader>
                  <Form {...vehicleForm}>
                    <form onSubmit={vehicleForm.handleSubmit((data) => createVehicleMutation.mutate(data))} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>System Name</FormLabel>
                              <FormControl>
                                <Input placeholder="saloon" className="bg-white/5 border-white/10" data-testid="input-vehicle-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="displayName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Display Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Standard Saloon" className="bg-white/5 border-white/10" data-testid="input-vehicle-displayName" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={vehicleForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input placeholder="Comfortable sedan for up to 4 passengers" className="bg-white/5 border-white/10" data-testid="input-vehicle-description" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="maxPassengers"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Passengers</FormLabel>
                              <FormControl>
                                <Input type="number" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="maxLuggage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Luggage</FormLabel>
                              <FormControl>
                                <Input type="number" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="basePrice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Base Price (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="25.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="pricePerMile"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price Per Mile (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="2.50" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="perPassengerSurcharge"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Per Passenger Surcharge (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="perLuggageSurcharge"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Per Luggage Surcharge (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={vehicleForm.control}
                          name="sortOrder"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sort Order</FormLabel>
                              <FormControl>
                                <Input type="number" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="isActive"
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-3 pt-6">
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                              <FormLabel className="!mt-0">Active</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createVehicleMutation.isPending}
                        data-testid="button-submit-vehicle"
                      >
                        {createVehicleMutation.isPending ? "Adding..." : "Add Vehicle Type"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vehicleTypes.map((vehicle) => (
                <Card key={vehicle.id} className="bg-white/5 border-white/10" data-testid={`card-vehicle-${vehicle.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-white">{vehicle.displayName}</h3>
                        <p className="text-sm text-white/60">{vehicle.name}</p>
                      </div>
                      <Badge className={vehicle.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {vehicle.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Base Price:</span>
                        <span className="text-primary font-semibold">£{vehicle.basePrice}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Per Mile:</span>
                        <span className="text-white">£{vehicle.pricePerMile}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Max Passengers:</span>
                        <span className="text-white">{vehicle.maxPassengers}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Max Luggage:</span>
                        <span className="text-white">{vehicle.maxLuggage}</span>
                      </div>
                      {vehicle.perPassengerSurcharge && parseFloat(vehicle.perPassengerSurcharge) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-white/60">Per Passenger:</span>
                          <span className="text-white">+£{vehicle.perPassengerSurcharge}</span>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
                        data-testid={`button-delete-vehicle-${vehicle.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {vehicleTypes.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/60">
                  <Car className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No vehicle types configured</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="mileage" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Mileage Rates</h2>
              <Dialog open={showAddMileage} onOpenChange={setShowAddMileage}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-mileage">
                    <Plus className="w-4 h-4 mr-2" /> Add Mileage Rate
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                  <DialogHeader>
                    <DialogTitle>Add Mileage Rate</DialogTitle>
                  </DialogHeader>
                  <Form {...mileageForm}>
                    <form onSubmit={mileageForm.handleSubmit((data) => createMileageMutation.mutate(data))} className="space-y-4 mt-4">
                      <FormField
                        control={mileageForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rate Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Standard Rate" className="bg-white/5 border-white/10" data-testid="input-mileage-name" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={mileageForm.control}
                          name="ratePerMile"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rate Per Mile (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="2.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={mileageForm.control}
                          name="minimumFare"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Minimum Fare (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="15.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={mileageForm.control}
                        name="isActive"
                        render={({ field }) => (
                          <FormItem className="flex items-center gap-3">
                            <FormControl>
                              <Switch checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                            <FormLabel className="!mt-0">Active</FormLabel>
                          </FormItem>
                        )}
                      />
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createMileageMutation.isPending}
                        data-testid="button-submit-mileage"
                      >
                        {createMileageMutation.isPending ? "Adding..." : "Add Mileage Rate"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {mileageRates.map((rate) => (
                <Card key={rate.id} className="bg-white/5 border-white/10" data-testid={`card-mileage-${rate.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-white">{rate.name}</h3>
                      <Badge className={rate.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {rate.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Rate Per Mile:</span>
                        <span className="text-primary font-semibold">£{rate.ratePerMile}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Minimum Fare:</span>
                        <span className="text-white">£{rate.minimumFare}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteMileageMutation.mutate(rate.id)}
                        data-testid={`button-delete-mileage-${rate.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {mileageRates.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/60">
                  <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No mileage rates configured</p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="postcodes" className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Postcode Zones</h2>
                <Dialog open={showAddZone} onOpenChange={setShowAddZone}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-zone">
                      <Plus className="w-4 h-4 mr-2" /> Add Zone
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                    <DialogHeader>
                      <DialogTitle>Add Postcode Zone</DialogTitle>
                    </DialogHeader>
                    <Form {...zoneForm}>
                      <form onSubmit={zoneForm.handleSubmit((data) => createZoneMutation.mutate(data))} className="space-y-4 mt-4">
                        <FormField
                          control={zoneForm.control}
                          name="zoneName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Zone Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Central London" className="bg-white/5 border-white/10" data-testid="input-zone-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={zoneForm.control}
                          name="postcodePrefix"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Postcode Prefix(es)</FormLabel>
                              <FormControl>
                                <Input placeholder="W1, W2, WC1, WC2" className="bg-white/5 border-white/10" data-testid="input-zone-prefix" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={zoneForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Input placeholder="West End and Central areas" className="bg-white/5 border-white/10" data-testid="input-zone-description" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createZoneMutation.isPending}
                          data-testid="button-submit-zone"
                        >
                          {createZoneMutation.isPending ? "Adding..." : "Add Zone"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {postcodeZones.map((zone) => (
                  <Card key={zone.id} className="bg-white/5 border-white/10" data-testid={`card-zone-${zone.id}`}>
                    <CardContent className="p-4">
                      <h3 className="font-bold text-white mb-1">{zone.zoneName}</h3>
                      <p className="text-primary font-mono text-sm mb-2">{zone.postcodePrefix}</p>
                      {zone.description && (
                        <p className="text-xs text-white/60">{zone.description}</p>
                      )}
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteZoneMutation.mutate(zone.id)}
                        data-testid={`button-delete-zone-${zone.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                {postcodeZones.length === 0 && (
                  <div className="col-span-full text-center py-8 text-white/60">
                    <p>No postcode zones configured</p>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Zone-to-Zone Prices</h2>
                <Dialog open={showAddPrice} onOpenChange={setShowAddPrice}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-price" disabled={postcodeZones.length < 2}>
                      <Plus className="w-4 h-4 mr-2" /> Add Price
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                    <DialogHeader>
                      <DialogTitle>Add Zone-to-Zone Price</DialogTitle>
                    </DialogHeader>
                    <Form {...priceForm}>
                      <form onSubmit={priceForm.handleSubmit((data) => createPriceMutation.mutate(data))} className="space-y-4 mt-4">
                        <FormField
                          control={priceForm.control}
                          name="fromZoneId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>From Zone</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select zone" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  {postcodeZones.map((zone) => (
                                    <SelectItem key={zone.id} value={zone.id}>{zone.zoneName}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={priceForm.control}
                          name="toZoneId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>To Zone</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select zone" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  {postcodeZones.map((zone) => (
                                    <SelectItem key={zone.id} value={zone.id}>{zone.zoneName}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={priceForm.control}
                          name="basePrice"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Base Price (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="50.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={priceForm.control}
                          name="isActive"
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-3">
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                              <FormLabel className="!mt-0">Active</FormLabel>
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createPriceMutation.isPending}
                          data-testid="button-submit-price"
                        >
                          {createPriceMutation.isPending ? "Adding..." : "Add Price"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {postcodePrices.map((price) => (
                  <Card key={price.id} className="bg-white/5 border-white/10" data-testid={`card-price-${price.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-white">{getZoneName(price.fromZoneId)}</span>
                          <span className="text-white/40">→</span>
                          <span className="text-white">{getZoneName(price.toZoneId)}</span>
                        </div>
                        <Badge className={price.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                          {price.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="text-2xl font-bold text-primary">£{price.basePrice}</div>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deletePriceMutation.mutate(price.id)}
                        data-testid={`button-delete-price-${price.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
                {postcodePrices.length === 0 && (
                  <div className="col-span-full text-center py-8 text-white/60">
                    <p>No zone-to-zone prices configured</p>
                    {postcodeZones.length < 2 && <p className="text-sm mt-2">Add at least 2 zones first</p>}
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="promotions" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Promotion Codes</h2>
              <Dialog open={showAddPromo} onOpenChange={setShowAddPromo}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-promo">
                    <Plus className="w-4 h-4 mr-2" /> Add Promotion
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
                  <DialogHeader>
                    <DialogTitle>Add Promotion</DialogTitle>
                  </DialogHeader>
                  <Form {...promoForm}>
                    <form onSubmit={promoForm.handleSubmit((data) => createPromoMutation.mutate(data))} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={promoForm.control}
                          name="code"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Promo Code</FormLabel>
                              <FormControl>
                                <Input placeholder="SAVE20" className="bg-white/5 border-white/10 uppercase" data-testid="input-promo-code" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={promoForm.control}
                          name="discountType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Discount Type</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent className="bg-zinc-900 border-zinc-800">
                                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                                  <SelectItem value="fixed">Fixed Amount (£)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={promoForm.control}
                          name="discountValue"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Discount Value</FormLabel>
                              <FormControl>
                                <Input placeholder="10" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={promoForm.control}
                          name="minBookingAmount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Min Booking (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="0" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={promoForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input placeholder="20% off your first booking" className="bg-white/5 border-white/10" data-testid="input-promo-description" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={promoForm.control}
                          name="maxUses"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Uses (optional)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="100" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={promoForm.control}
                          name="isActive"
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-3 pt-6">
                              <FormControl>
                                <Switch checked={field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                              <FormLabel className="!mt-0">Active</FormLabel>
                            </FormItem>
                          )}
                        />
                      </div>
                      <Button 
                        type="submit" 
                        className="w-full bg-primary text-black hover:bg-primary/90"
                        disabled={createPromoMutation.isPending}
                        data-testid="button-submit-promo"
                      >
                        {createPromoMutation.isPending ? "Adding..." : "Add Promotion"}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {promotions.map((promo) => (
                <Card key={promo.id} className="bg-white/5 border-white/10" data-testid={`card-promo-${promo.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold font-mono text-primary text-lg">{promo.code}</h3>
                        {promo.description && (
                          <p className="text-sm text-white/60">{promo.description}</p>
                        )}
                      </div>
                      <Badge className={promo.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                        {promo.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Discount:</span>
                        <span className="text-white font-semibold">
                          {promo.discountType === "percentage" ? `${promo.discountValue}%` : `£${promo.discountValue}`}
                        </span>
                      </div>
                      {promo.minBookingAmount && parseFloat(promo.minBookingAmount) > 0 && (
                        <div className="flex justify-between">
                          <span className="text-white/60">Min Booking:</span>
                          <span className="text-white">£{promo.minBookingAmount}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span className="text-white/60">Used:</span>
                        <span className="text-white">{promo.usedCount || 0}{promo.maxUses ? ` / ${promo.maxUses}` : ""}</span>
                      </div>
                    </div>
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="w-full mt-4 border-red-500/30 text-red-400 hover:bg-red-500/20"
                      onClick={() => deletePromoMutation.mutate(promo.id)}
                      data-testid={`button-delete-promo-${promo.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {promotions.length === 0 && (
                <div className="col-span-full text-center py-12 text-white/60">
                  <Tag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No promotions configured</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
