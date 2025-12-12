import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, differenceInSeconds, startOfDay, addDays, endOfDay } from "date-fns";
import { 
  Car, Users, Clock, MapPin, Phone, Mail, Plane, 
  CheckCircle2, XCircle, RefreshCw,
  Search, UserPlus, Truck, PoundSterling, Tag, Plus, Trash2,
  FileText, Check, X, AlertTriangle, Shield, LogOut,
  Zap, Activity, TrendingUp, Play, Pause, Eye, BarChart3, Globe,
  Edit2, PauseCircle, Calendar, Target, Megaphone, Share2, Link2, ExternalLink,
  Facebook, Twitter, Linkedin, Instagram, Send, Sparkles
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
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

import { useToast } from "@/hooks/use-toast";
import { AddressAutocomplete } from "@/components/address-autocomplete";
import type { Booking, Driver, Vehicle, DriverDocument, VehicleDocument, VehicleType, MileageRate, PostcodeZone, PostcodePrice, Promotion, SeoTask, SeoActivityLog, SeoAsset, SeoBlog, AdAccount, AdCampaign, AdCampaignMetric, DirectorySubmission, SocialPost, BacklinkOpportunity, FreeListing, TrafficChannel, AiContentVariant, AiOptimizationRun, SectorProfile, AiGeneratedImage, AiBudgetSettings } from "@shared/schema";
import { Brain, Image as ImageIcon, Cpu, DollarSign, Layers, Wand2 } from "lucide-react";
import { DRIVER_DOCUMENT_TYPES, VEHICLE_DOCUMENT_TYPES, DOCUMENT_STATUS, AD_PLATFORMS, CAMPAIGN_TYPES, BUSINESS_DIRECTORIES, FREE_LISTING_SITES, SOCIAL_PLATFORMS } from "@shared/schema";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Textarea } from "@/components/ui/textarea";

const addDriverSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number required"),
  email: z.string().email().optional().or(z.literal("")),
  licenseNumber: z.string().min(5, "License number required"),
  vehicleType: z.string().min(1, "Vehicle type required"),
  vehiclePlate: z.string().min(2, "Vehicle plate required"),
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
  isActive: z.boolean().default(true),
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

const jobEditSchema = z.object({
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z.string().email("Valid email required"),
  customerPhone: z.string().min(1, "Phone is required"),
  pickupAddress: z.string().min(1, "Pickup address is required"),
  dropoffAddress: z.string().min(1, "Dropoff address is required"),
  viaAddress: z.string().optional(),
  pickupDate: z.string().min(1, "Pickup date is required"),
  flightNumber: z.string().optional(),
  vehicleType: z.string().min(1, "Vehicle type is required"),
  passengers: z.coerce.number().min(1),
  luggage: z.coerce.number().min(0),
  price: z.string().min(1, "Price is required"),
  parkingFee: z.string().optional(),
  waitCharge: z.string().optional(),
  extras: z.string().optional(),
  waitAndReturn: z.boolean().optional(),
  notes: z.string().optional(),
  jobComments: z.string().optional(),
  status: z.string(),
  driverId: z.string().optional().or(z.literal("")),
  assignedVehicleId: z.string().optional().or(z.literal("")),
  paymentStatus: z.string().optional(),
});

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  confirmed: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  assigned: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  in_progress: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-400 border-red-500/30",
  on_hold: "bg-orange-600/20 text-orange-300 border-orange-600/30",
  postponed: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

const driverStatusColors: Record<string, string> = {
  available: "bg-green-500/20 text-green-400 border-green-500/30",
  busy: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  offline: "bg-gray-500/20 text-gray-400 border-gray-500/30",
};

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

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

  // Check admin authentication
  const { data: authData, isLoading: authLoading } = useQuery<{ isAdmin: boolean }>({
    queryKey: ["/api/admin/check"],
  });

  useEffect(() => {
    if (!authLoading && authData && !authData.isAdmin) {
      setLocation("/admin/login");
    }
  }, [authData, authLoading, setLocation]);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showAddDriver, setShowAddDriver] = useState(false);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddVehicleType, setShowAddVehicleType] = useState(false);
  const [showAddMileage, setShowAddMileage] = useState(false);
  const [showAddZone, setShowAddZone] = useState(false);
  const [showAddPrice, setShowAddPrice] = useState(false);
  const [showAddPromo, setShowAddPromo] = useState(false);
  const [showAddDriverDoc, setShowAddDriverDoc] = useState(false);
  const [showAddVehicleDoc, setShowAddVehicleDoc] = useState(false);
  const [showJobEdit, setShowJobEdit] = useState(false);
  const [editingJob, setEditingJob] = useState<Booking | null>(null);
  const [showCreateBooking, setShowCreateBooking] = useState(false);
  const [generatedPaymentLink, setGeneratedPaymentLink] = useState<string | null>(null);
  const [showAssignDriver, setShowAssignDriver] = useState(false);
  const [assigningBooking, setAssigningBooking] = useState<Booking | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
  const [timerTick, setTimerTick] = useState(0);
  const [showAmendDialog, setShowAmendDialog] = useState(false);
  const [amendingBooking, setAmendingBooking] = useState<Booking | null>(null);
  const [showPostponeDialog, setShowPostponeDialog] = useState(false);
  const [postponingBooking, setPostponingBooking] = useState<Booking | null>(null);
  const [showHoldDialog, setShowHoldDialog] = useState(false);
  const [holdingBooking, setHoldingBooking] = useState<Booking | null>(null);
  const [holdReason, setHoldReason] = useState("");
  const [postponeDate, setPostponeDate] = useState<Date | undefined>(undefined);

  // SEO Blog and Advertising state
  const [showAddBlog, setShowAddBlog] = useState(false);
  const [showAddAdAccount, setShowAddAdAccount] = useState(false);
  const [showAddCampaign, setShowAddCampaign] = useState(false);
  const [newBlogTitle, setNewBlogTitle] = useState("");
  const [newBlogContent, setNewBlogContent] = useState("");
  const [newBlogCategory, setNewBlogCategory] = useState("");
  const [newAdPlatform, setNewAdPlatform] = useState("");
  const [newAdAccountName, setNewAdAccountName] = useState("");
  const [newAdAccountId, setNewAdAccountId] = useState("");
  const [newCampaignName, setNewCampaignName] = useState("");
  const [newCampaignType, setNewCampaignType] = useState("");
  const [newCampaignBudget, setNewCampaignBudget] = useState("");
  const [newCampaignKeywords, setNewCampaignKeywords] = useState("");

  // Traffic Attraction state
  const [showAddDirectory, setShowAddDirectory] = useState(false);
  const [showAddSocialPost, setShowAddSocialPost] = useState(false);
  const [showAddBacklink, setShowAddBacklink] = useState(false);
  const [showAddFreeListing, setShowAddFreeListing] = useState(false);
  // Directory form fields
  const [newDirectoryName, setNewDirectoryName] = useState("");
  const [newDirectoryUrl, setNewDirectoryUrl] = useState("");
  const [newDirectoryCategory, setNewDirectoryCategory] = useState("");
  // Social post form fields
  const [newSocialPlatform, setNewSocialPlatform] = useState("");
  const [newSocialContent, setNewSocialContent] = useState("");
  const [newSocialHashtags, setNewSocialHashtags] = useState("");
  // Backlink form fields
  const [newBacklinkUrl, setNewBacklinkUrl] = useState("");
  const [newBacklinkDomain, setNewBacklinkDomain] = useState("");
  const [newBacklinkAuthority, setNewBacklinkAuthority] = useState("");
  const [newBacklinkEmail, setNewBacklinkEmail] = useState("");
  // Free listing form fields
  const [newListingSite, setNewListingSite] = useState("");
  const [newListingTitle, setNewListingTitle] = useState("");
  const [newListingDescription, setNewListingDescription] = useState("");
  const [newListingCategory, setNewListingCategory] = useState("");

  // AI Engine state
  const [showGenerateCampaign, setShowGenerateCampaign] = useState(false);
  const [generateCampaignUrl, setGenerateCampaignUrl] = useState("");
  const [generateCampaignLoading, setGenerateCampaignLoading] = useState(false);
  const [aiGenerateBlogs, setAiGenerateBlogs] = useState(true);
  const [aiGenerateAds, setAiGenerateAds] = useState(true);
  const [aiGenerateSocial, setAiGenerateSocial] = useState(true);
  const [aiGenerateImages, setAiGenerateImages] = useState(true);
  const [showGenerateImage, setShowGenerateImage] = useState(false);
  const [newImagePrompt, setNewImagePrompt] = useState("");
  const [newImagePurpose, setNewImagePurpose] = useState("ad");
  // Double confirmation for chargeable actions
  const [confirmCampaignStep, setConfirmCampaignStep] = useState(0); // 0=form, 1=first confirm, 2=final confirm
  const [confirmImageStep, setConfirmImageStep] = useState(0);
  const [confirmOptimizeStep, setConfirmOptimizeStep] = useState(0);

  // Timer for countdown updates
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerTick(t => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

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

  const vehicleTypeForm = useForm<z.infer<typeof vehicleTypeSchema>>({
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

  const jobEditForm = useForm<z.infer<typeof jobEditSchema>>({
    resolver: zodResolver(jobEditSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      pickupAddress: "",
      dropoffAddress: "",
      viaAddress: "",
      pickupDate: "",
      flightNumber: "",
      vehicleType: "",
      passengers: 1,
      luggage: 0,
      price: "0",
      parkingFee: "0",
      waitCharge: "0",
      extras: "0",
      waitAndReturn: false,
      notes: "",
      jobComments: "",
      status: "pending",
      driverId: "",
      assignedVehicleId: "",
      paymentStatus: "pending",
    },
  });

  // Data queries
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

  const { data: vehicles = [], refetch: refetchVehicles } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
  });

  const { data: vehicleTypes = [], refetch: refetchVehicleTypes } = useQuery<VehicleType[]>({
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

  const { data: seoTasks = [], refetch: refetchSeoTasks } = useQuery<SeoTask[]>({
    queryKey: ["/api/seo/tasks"],
    queryFn: async () => {
      const res = await fetch("/api/seo/tasks");
      if (!res.ok) throw new Error("Failed to fetch SEO tasks");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: seoActivity = [], refetch: refetchSeoActivity } = useQuery<SeoActivityLog[]>({
    queryKey: ["/api/seo/activity"],
    queryFn: async () => {
      const res = await fetch("/api/seo/activity?limit=50");
      if (!res.ok) throw new Error("Failed to fetch SEO activity");
      return res.json();
    },
    refetchInterval: 10000,
  });

  const { data: seoAssets = [], refetch: refetchSeoAssets } = useQuery<SeoAsset[]>({
    queryKey: ["/api/seo/assets"],
    queryFn: async () => {
      const res = await fetch("/api/seo/assets");
      if (!res.ok) throw new Error("Failed to fetch SEO assets");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: seoWebsites = [], refetch: refetchSeoWebsites } = useQuery<any[]>({
    queryKey: ["/api/seo/websites"],
    queryFn: async () => {
      const res = await fetch("/api/seo/websites");
      if (!res.ok) throw new Error("Failed to fetch SEO websites");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: seoBlogs = [], refetch: refetchSeoBlogs } = useQuery<SeoBlog[]>({
    queryKey: ["/api/seo/blogs"],
    queryFn: async () => {
      const res = await fetch("/api/seo/blogs");
      if (!res.ok) throw new Error("Failed to fetch SEO blogs");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: adAccounts = [], refetch: refetchAdAccounts } = useQuery<AdAccount[]>({
    queryKey: ["/api/ads/accounts"],
    queryFn: async () => {
      const res = await fetch("/api/ads/accounts");
      if (!res.ok) throw new Error("Failed to fetch ad accounts");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: adCampaigns = [], refetch: refetchAdCampaigns } = useQuery<AdCampaign[]>({
    queryKey: ["/api/ads/campaigns"],
    queryFn: async () => {
      const res = await fetch("/api/ads/campaigns");
      if (!res.ok) throw new Error("Failed to fetch ad campaigns");
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: adCampaignMetrics = [] } = useQuery<AdCampaignMetric[]>({
    queryKey: ["/api/ads/metrics"],
    queryFn: async () => {
      const res = await fetch("/api/ads/metrics");
      if (!res.ok) throw new Error("Failed to fetch ad metrics");
      return res.json();
    },
    refetchInterval: 60000,
  });

  // Traffic Attraction queries
  const { data: directorySubmissions = [], refetch: refetchDirectories } = useQuery<DirectorySubmission[]>({
    queryKey: ["/api/traffic/directories"],
    queryFn: async () => {
      const res = await fetch("/api/traffic/directories");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: socialPosts = [], refetch: refetchSocialPosts } = useQuery<SocialPost[]>({
    queryKey: ["/api/traffic/social-posts"],
    queryFn: async () => {
      const res = await fetch("/api/traffic/social-posts");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: backlinkOpportunities = [], refetch: refetchBacklinks } = useQuery<BacklinkOpportunity[]>({
    queryKey: ["/api/traffic/backlinks"],
    queryFn: async () => {
      const res = await fetch("/api/traffic/backlinks");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: freeListings = [], refetch: refetchFreeListings } = useQuery<FreeListing[]>({
    queryKey: ["/api/traffic/free-listings"],
    queryFn: async () => {
      const res = await fetch("/api/traffic/free-listings");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: trafficChannels = [], refetch: refetchTrafficChannels } = useQuery<TrafficChannel[]>({
    queryKey: ["/api/traffic/channels"],
    queryFn: async () => {
      const res = await fetch("/api/traffic/channels");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  // AI Engine queries
  const { data: aiContentVariants = [], refetch: refetchAiVariants } = useQuery<AiContentVariant[]>({
    queryKey: ["/api/ai/variants"],
    queryFn: async () => {
      const res = await fetch("/api/ai/variants");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: aiOptimizationRuns = [], refetch: refetchAiRuns } = useQuery<AiOptimizationRun[]>({
    queryKey: ["/api/ai/optimization-runs"],
    queryFn: async () => {
      const res = await fetch("/api/ai/optimization-runs");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: sectorProfiles = [], refetch: refetchSectors } = useQuery<SectorProfile[]>({
    queryKey: ["/api/ai/sectors"],
    queryFn: async () => {
      const res = await fetch("/api/ai/sectors");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: aiImages = [], refetch: refetchAiImages } = useQuery<AiGeneratedImage[]>({
    queryKey: ["/api/ai/images"],
    queryFn: async () => {
      const res = await fetch("/api/ai/images");
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 30000,
  });

  const { data: aiBudgetSettings } = useQuery<AiBudgetSettings | null>({
    queryKey: ["/api/ai/budget"],
    queryFn: async () => {
      const res = await fetch("/api/ai/budget");
      if (!res.ok) return null;
      return res.json();
    },
    refetchInterval: 30000,
  });

  // SEO Website state
  const [newWebsiteUrl, setNewWebsiteUrl] = useState("");
  const [newWebsiteName, setNewWebsiteName] = useState("");
  const [newWebsiteKeywords, setNewWebsiteKeywords] = useState("");

  // Mutations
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

  const updateBookingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: z.infer<typeof jobEditSchema> }) => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          pickupDate: data.pickupDate ? new Date(data.pickupDate).toISOString() : undefined,
          viaAddresses: data.viaAddress ? [data.viaAddress] : [],
        }),
      });
      if (!res.ok) throw new Error("Failed to update booking");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking Updated", description: "Job details have been saved" });
      setShowJobEdit(false);
      setEditingJob(null);
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const holdBookingMutation = useMutation({
    mutationFn: async ({ id, holdReason }: { id: string; holdReason: string }) => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "on_hold", holdReason }),
      });
      if (!res.ok) throw new Error("Failed to put booking on hold");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking On Hold", description: "Booking has been placed on hold" });
      setShowHoldDialog(false);
      setHoldingBooking(null);
      setHoldReason("");
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const resumeBookingMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "confirmed", holdReason: null }),
      });
      if (!res.ok) throw new Error("Failed to resume booking");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking Resumed", description: "Booking has been resumed from hold" });
    },
  });

  const postponeBookingMutation = useMutation({
    mutationFn: async ({ id, newDate, originalDate }: { id: string; newDate: Date; originalDate: Date }) => {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          status: "postponed", 
          pickupDate: newDate.toISOString(),
          originalPickupDate: originalDate.toISOString()
        }),
      });
      if (!res.ok) throw new Error("Failed to postpone booking");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking Postponed", description: "Booking has been rescheduled" });
      setShowPostponeDialog(false);
      setPostponingBooking(null);
      setPostponeDate(undefined);
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const createBookingMutation = useMutation({
    mutationFn: async (data: z.infer<typeof jobEditSchema>) => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          pickupAddress: data.pickupAddress,
          dropoffAddress: data.dropoffAddress,
          pickupDate: data.pickupDate ? new Date(data.pickupDate).toISOString() : new Date().toISOString(),
          vehicleType: data.vehicleType,
          passengers: data.passengers,
          luggage: data.luggage,
          price: data.price,
          parkingFee: data.parkingFee || "0",
          waitCharge: data.waitCharge || "0",
          extras: data.extras || "0",
          flightNumber: data.flightNumber,
          notes: data.notes,
          currency: "GBP",
          paymentStatus: data.paymentStatus || "pending",
        }),
      });
      if (!res.ok) throw new Error("Failed to create booking");
      return res.json();
    },
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking Created", description: `Booking ${booking.bookingRef} has been created` });
      setEditingJob(booking);
      return booking;
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });

  const createPaymentLinkMutation = useMutation({
    mutationFn: async ({ bookingId, amount, customerEmail, customerName, description }: { 
      bookingId: string; 
      amount: number; 
      customerEmail: string; 
      customerName: string;
      description: string;
    }) => {
      const res = await fetch("/api/checkout/create-payment-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, amount, customerEmail, customerName, description }),
      });
      if (!res.ok) throw new Error("Failed to create payment link");
      return res.json();
    },
    onSuccess: (data) => {
      setGeneratedPaymentLink(data.url);
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Payment Link Created", description: "Payment link has been generated" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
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
      setShowAssignDriver(false);
      setAssigningBooking(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to assign driver", variant: "destructive" });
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

  const deleteBookingMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete booking");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      toast({ title: "Booking Deleted", description: "The booking has been permanently removed" });
      setShowDeleteConfirm(false);
      setDeletingBooking(null);
      setShowJobEdit(false);
      setEditingJob(null);
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to delete booking", variant: "destructive" });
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

  const createVehicleTypeMutation = useMutation({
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
      toast({ title: "Vehicle Type Added" });
      setShowAddVehicleType(false);
      vehicleTypeForm.reset();
    },
  });

  const deleteVehicleTypeMutation = useMutation({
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

  const runSeoTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch(`/api/seo/tasks/${taskId}/run`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to run task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seo/activity"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seo/assets"] });
      toast({ title: "Task Triggered", description: "SEO task is now running" });
    },
  });

  const pauseSeoTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch(`/api/seo/tasks/${taskId}/pause`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to pause task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/tasks"] });
      toast({ title: "Task Paused" });
    },
  });

  const resumeSeoTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const res = await fetch(`/api/seo/tasks/${taskId}/resume`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to resume task");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/tasks"] });
      toast({ title: "Task Resumed" });
    },
  });

  const deploySeoAssetMutation = useMutation({
    mutationFn: async (assetId: string) => {
      const res = await fetch(`/api/seo/assets/${assetId}/deploy`, { method: "PATCH" });
      if (!res.ok) throw new Error("Failed to deploy asset");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/assets"] });
      toast({ title: "Asset Deployed", description: "SEO asset has been deployed" });
    },
  });

  const addSeoWebsiteMutation = useMutation({
    mutationFn: async (data: { url: string; displayName: string; targetKeywords: string[] }) => {
      const res = await fetch("/api/seo/websites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to add website");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/websites"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seo/activity"] });
      setNewWebsiteUrl("");
      setNewWebsiteName("");
      setNewWebsiteKeywords("");
      toast({ title: "Website Added", description: "SEO campaign started for this website" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteSeoWebsiteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/seo/websites/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete website");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/websites"] });
      toast({ title: "Website Removed", description: "SEO campaign stopped" });
    },
  });

  const runSeoWebsiteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/seo/websites/${id}/run`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to run SEO");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/websites"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seo/activity"] });
      toast({ title: "SEO Running", description: "Building SEO for this website" });
    },
  });

  const createSeoBlogMutation = useMutation({
    mutationFn: async (data: { title: string; content: string; category: string }) => {
      const res = await fetch("/api/seo/blogs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          status: 'draft',
          isPublished: false,
        }),
      });
      if (!res.ok) throw new Error("Failed to create blog");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      setShowAddBlog(false);
      setNewBlogTitle("");
      setNewBlogContent("");
      setNewBlogCategory("");
      toast({ title: "Blog Created", description: "New blog post created as draft" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const publishSeoBlogMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/seo/blogs/${id}/publish`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to publish blog");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      toast({ title: "Blog Published", description: "Blog post is now live" });
    },
  });

  const deleteSeoBlogMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/seo/blogs/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete blog");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      toast({ title: "Blog Deleted" });
    },
  });

  const createAdAccountMutation = useMutation({
    mutationFn: async (data: { platform: string; accountName: string; accountId?: string }) => {
      const res = await fetch("/api/ads/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          status: 'pending',
          isConnected: false,
        }),
      });
      if (!res.ok) throw new Error("Failed to create ad account");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ads/accounts"] });
      setShowAddAdAccount(false);
      setNewAdPlatform("");
      setNewAdAccountName("");
      setNewAdAccountId("");
      toast({ title: "Ad Account Added", description: "New advertising account connected" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createAdCampaignMutation = useMutation({
    mutationFn: async (data: { name: string; type: string; budget: string; keywords?: string[] }) => {
      const res = await fetch("/api/ads/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          status: 'draft',
          isAuto: false,
        }),
      });
      if (!res.ok) throw new Error("Failed to create campaign");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ads/campaigns"] });
      setShowAddCampaign(false);
      setNewCampaignName("");
      setNewCampaignType("");
      setNewCampaignBudget("");
      setNewCampaignKeywords("");
      toast({ title: "Campaign Created", description: "New advertising campaign created" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Traffic Attraction mutations
  const addDirectorySubmissionMutation = useMutation({
    mutationFn: async (data: { directoryName: string; directoryUrl: string; category?: string }) => {
      const res = await fetch("/api/traffic/directories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, submissionStatus: 'pending' }),
      });
      if (!res.ok) throw new Error("Failed to add directory");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/directories"] });
      setShowAddDirectory(false);
      setNewDirectoryName("");
      setNewDirectoryUrl("");
      setNewDirectoryCategory("");
      toast({ title: "Directory Added", description: "Directory submission queued" });
    },
  });

  const submitDirectoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/traffic/directories/${id}/submit`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to submit to directory");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/directories"] });
      toast({ title: "Submitted", description: "Directory submission sent" });
    },
  });

  const deleteDirectoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/traffic/directories/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete directory");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/directories"] });
      toast({ title: "Directory Removed" });
    },
  });

  const addSocialPostMutation = useMutation({
    mutationFn: async (data: { platform: string; content: string; hashtags?: string[] }) => {
      const res = await fetch("/api/traffic/social-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, status: 'draft' }),
      });
      if (!res.ok) throw new Error("Failed to add social post");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      setShowAddSocialPost(false);
      setNewSocialPlatform("");
      setNewSocialContent("");
      setNewSocialHashtags("");
      toast({ title: "Social Post Created", description: "Post saved as draft" });
    },
  });

  const generateSocialPostsMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/traffic/social-posts/generate", { method: "POST" });
      if (!res.ok) throw new Error("Failed to generate posts");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      toast({ title: "Posts Generated", description: "Social posts created for all platforms" });
    },
  });

  const deleteSocialPostMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/traffic/social-posts/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete post");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      toast({ title: "Post Deleted" });
    },
  });

  const addBacklinkMutation = useMutation({
    mutationFn: async (data: { targetUrl: string; targetDomain: string; domainAuthority?: number; contactEmail?: string }) => {
      const res = await fetch("/api/traffic/backlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, outreachStatus: 'identified' }),
      });
      if (!res.ok) throw new Error("Failed to add backlink");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/backlinks"] });
      setShowAddBacklink(false);
      setNewBacklinkUrl("");
      setNewBacklinkDomain("");
      setNewBacklinkAuthority("");
      setNewBacklinkEmail("");
      toast({ title: "Backlink Added", description: "Backlink opportunity tracked" });
    },
  });

  const updateBacklinkStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await fetch(`/api/traffic/backlinks/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ outreachStatus: status }),
      });
      if (!res.ok) throw new Error("Failed to update backlink status");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/backlinks"] });
      toast({ title: "Status Updated" });
    },
  });

  const deleteBacklinkMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/traffic/backlinks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete backlink");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/backlinks"] });
      toast({ title: "Backlink Removed" });
    },
  });

  const addFreeListingMutation = useMutation({
    mutationFn: async (data: { siteName: string; siteUrl: string; listingTitle: string; listingDescription?: string; category?: string }) => {
      const res = await fetch("/api/traffic/free-listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, status: 'pending' }),
      });
      if (!res.ok) throw new Error("Failed to add free listing");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/free-listings"] });
      setShowAddFreeListing(false);
      setNewListingSite("");
      setNewListingTitle("");
      setNewListingDescription("");
      setNewListingCategory("");
      toast({ title: "Free Listing Added", description: "Listing saved" });
    },
  });

  const deleteFreeListingMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/traffic/free-listings/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete listing");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/free-listings"] });
      toast({ title: "Listing Removed" });
    },
  });

  const generateTrafficContentMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/traffic/generate-content", { method: "POST" });
      if (!res.ok) throw new Error("Failed to generate content");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/directories"] });
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/backlinks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      toast({ title: "Content Generated", description: "Traffic content created successfully" });
    },
  });

  // AI Engine mutations
  const generateCampaignMutation = useMutation({
    mutationFn: async (data: { url: string; generateBlogs: boolean; generateAds: boolean; generateSocial: boolean; generateImages: boolean }) => {
      const res = await fetch("/api/ai/generate-campaign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate campaign");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/variants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/sectors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/images"] });
      setShowGenerateCampaign(false);
      setGenerateCampaignUrl("");
      toast({ title: "Campaign Generated", description: "AI has generated your content campaign" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const runOptimizationMutation = useMutation({
    mutationFn: async (runType?: string) => {
      const res = await fetch("/api/ai/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runType: runType || "performance_analysis" }),
      });
      if (!res.ok) throw new Error("Failed to run optimization");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/optimization-runs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ai/variants"] });
      toast({ title: "Optimization Complete", description: "AI has analyzed and optimized your content" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const generateImageMutation = useMutation({
    mutationFn: async (data: { prompt: string; purpose: string }) => {
      const res = await fetch("/api/ai/images/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to generate image");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai/images"] });
      setShowGenerateImage(false);
      setNewImagePrompt("");
      toast({ title: "Image Generated", description: "AI has created your image" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // FREE Content Generation Mutations
  const freeGenerateBlogMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/free/generate-blog", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (!res.ok) throw new Error("Failed to generate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      toast({ title: "FREE Blog Generated!", description: "A new blog post has been created from templates" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const freeGenerateSocialMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/free/generate-social", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (!res.ok) throw new Error("Failed to generate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      toast({ title: "FREE Social Post Generated!", description: "A new social post has been created from templates" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const freeGenerateAdsMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/free/generate-ads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (!res.ok) throw new Error("Failed to generate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ads/campaigns"] });
      toast({ title: "FREE Ad Campaign Generated!", description: "A new ad campaign has been created from templates" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const freeGenerateAllMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/free/generate-all", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (!res.ok) throw new Error("Failed to generate");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ads/campaigns"] });
      toast({ title: "FREE Content Generated!", description: "Blog, social posts, and ads have been created from templates" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const freeOptimizeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/free/optimize", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
      if (!res.ok) throw new Error("Failed to optimize");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/seo/blogs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/traffic/social-posts"] });
      toast({ title: "FREE Optimization Complete!", description: "Content has been optimized using rule-based templates" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  // Helper functions
  const getDriverName = (id: string) => drivers.find(d => d.id === id)?.name || "Unknown";
  const getVehicleInfo = (id: string) => {
    const vehicle = vehicles.find(v => v.id === id);
    return vehicle ? `${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber})` : "Unknown";
  };
  const getZoneName = (id: string) => {
    const zone = postcodeZones.find(z => z.id === id);
    return zone?.zoneName || "Unknown";
  };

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

  const alertCount = [...driverDocuments, ...vehicleDocuments].filter(doc => {
    const expiry = getExpiryStatus(doc.expiryDate);
    return expiry && (expiry.status === 'expired' || expiry.status === 'expiring_soon');
  }).length;

  // Uncovered bookings calculations (bookings without driver assigned)
  const uncoveredBookingsData = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const tomorrow = addDays(today, 1);
    const dayAfterTomorrow = addDays(today, 2);
    const day3 = addDays(today, 3);

    const activeStatuses = ['pending', 'confirmed'];
    const uncoveredBookings = bookings.filter(b => 
      activeStatuses.includes(b.status || '') && !b.driverId
    );

    const uncoveredToday = uncoveredBookings.filter(b => {
      const pickupTime = new Date(b.pickupDate);
      return pickupTime >= today && pickupTime < tomorrow;
    });

    const uncoveredTomorrow = uncoveredBookings.filter(b => {
      const pickupTime = new Date(b.pickupDate);
      return pickupTime >= tomorrow && pickupTime < dayAfterTomorrow;
    });

    const uncoveredDay3 = uncoveredBookings.filter(b => {
      const pickupTime = new Date(b.pickupDate);
      return pickupTime >= dayAfterTomorrow && pickupTime < day3;
    });

    // Find the next upcoming booking
    const upcomingBookings = bookings
      .filter(b => !['completed', 'cancelled'].includes(b.status || '') && new Date(b.pickupDate) > now)
      .sort((a, b) => new Date(a.pickupDate).getTime() - new Date(b.pickupDate).getTime());
    
    const nextBooking = upcomingBookings[0] || null;
    
    let countdown = { hours: 0, minutes: 0, seconds: 0, total: 0 };
    if (nextBooking) {
      const diff = differenceInSeconds(new Date(nextBooking.pickupDate), now);
      if (diff > 0) {
        countdown = {
          hours: Math.floor(diff / 3600),
          minutes: Math.floor((diff % 3600) / 60),
          seconds: diff % 60,
          total: diff
        };
      }
    }

    return {
      uncoveredToday,
      uncoveredTomorrow,
      uncoveredDay3,
      nextBooking,
      countdown
    };
  }, [bookings, timerTick]);

  const refreshAll = () => {
    refetchBookings();
    refetchDrivers();
    refetchVehicles();
    refetchVehicleTypes();
    refetchMileage();
    refetchZones();
    refetchPrices();
    refetchPromos();
    refetchDriverDocs();
    refetchVehicleDocs();
    refetchSeoTasks();
    refetchSeoActivity();
    refetchSeoAssets();
  };

  // Auth guard - show loading or redirect if not authenticated
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!authData?.isAdmin) {
    return null;
  }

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
                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                <p className="text-sm text-white/60">London Transfer Network</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {alertCount > 0 && (
                <Badge className="bg-red-500/20 text-red-400" data-testid="badge-alerts">
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  {alertCount} Doc Alerts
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
                onClick={() => window.location.href = "/"}
                className="border-white/10 hover:bg-white/10"
                data-testid="button-back-to-site"
              >
                Back to Site
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={async () => {
                  await apiRequest("POST", "/api/admin/logout", {});
                  window.location.href = "/admin/login";
                }}
                className="border-red-500/30 text-red-400 hover:bg-red-500/10"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-white/5 border-white/10" data-testid="stat-total-bookings">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-white" data-testid="text-total-count">{stats.total}</div>
              <div className="text-sm text-white/60">Total Bookings</div>
            </CardContent>
          </Card>
          <Card className="bg-yellow-500/10 border-yellow-500/20" data-testid="stat-pending">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-400" data-testid="text-pending-count">{stats.pending}</div>
              <div className="text-sm text-yellow-400/60">Pending</div>
            </CardContent>
          </Card>
          <Card className="bg-blue-500/10 border-blue-500/20" data-testid="stat-confirmed">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-400" data-testid="text-confirmed-count">{stats.confirmed}</div>
              <div className="text-sm text-blue-400/60">Confirmed</div>
            </CardContent>
          </Card>
          <Card className="bg-orange-500/10 border-orange-500/20" data-testid="stat-in-progress">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-orange-400" data-testid="text-in-progress-count">{stats.inProgress}</div>
              <div className="text-sm text-orange-400/60">In Progress</div>
            </CardContent>
          </Card>
          <Card className="bg-green-500/10 border-green-500/20" data-testid="stat-completed">
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-400" data-testid="text-completed-count">{stats.completed}</div>
              <div className="text-sm text-green-400/60">Completed</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="dispatch" className="space-y-4">
          <TabsList className="bg-white/5 border border-white/10 flex-wrap h-auto p-1">
            <TabsTrigger value="new-booking" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-new-booking">
              <Plus className="w-4 h-4 mr-2" /> New Booking
            </TabsTrigger>
            <TabsTrigger value="dispatch" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-dispatch">
              <Truck className="w-4 h-4 mr-2" /> Dispatch
            </TabsTrigger>
            <TabsTrigger value="drivers" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-drivers">
              <Users className="w-4 h-4 mr-2" /> Drivers
            </TabsTrigger>
            <TabsTrigger value="vehicles" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-vehicles">
              <Car className="w-4 h-4 mr-2" /> Vehicles
            </TabsTrigger>
            <TabsTrigger value="pricing" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-pricing">
              <PoundSterling className="w-4 h-4 mr-2" /> Pricing
            </TabsTrigger>
            <TabsTrigger value="documents" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-documents">
              <FileText className="w-4 h-4 mr-2" /> Documents
            </TabsTrigger>
            <TabsTrigger value="seo" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-seo">
              <Zap className="w-4 h-4 mr-2" /> Auto SEO
            </TabsTrigger>
            <TabsTrigger value="traffic" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-traffic">
              <Target className="w-4 h-4 mr-2" /> Traffic Attraction
            </TabsTrigger>
            <TabsTrigger value="ai" className="data-[state=active]:bg-primary data-[state=active]:text-black" data-testid="tab-ai">
              <Brain className="w-4 h-4 mr-2" /> AI Engine
            </TabsTrigger>
          </TabsList>

          {/* NEW BOOKING TAB */}
          <TabsContent value="new-booking" className="space-y-4" data-testid="new-booking-tab-content">
            <Card className="bg-white/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Create Manual Booking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <p className="text-white/60 mb-4">Use the booking form to create a new customer booking with full details.</p>
                  <Button
                    onClick={() => setShowCreateBooking(true)}
                    className="bg-primary text-black hover:bg-primary/90"
                    data-testid="button-open-new-booking"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Booking
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-gradient-to-r from-primary/10 to-blue-500/10 border-primary/30">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <Truck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Quick Booking Tips</h3>
                    <ul className="text-white/70 text-sm space-y-2">
                      <li>• Fill in customer details including name, phone, and email</li>
                      <li>• Set pickup and dropoff locations with date and time</li>
                      <li>• Assign a driver or leave unassigned for dispatch later</li>
                      <li>• Choose payment method: Cash or Card (sends payment link)</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* DISPATCH TAB */}
          <TabsContent value="dispatch" className="space-y-4">
            {/* Alert Counters Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="bg-red-500/10 border-red-500/30" data-testid="card-total-alerts">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-400" data-testid="text-total-alerts-count">{alertCount}</div>
                    <div className="text-xs text-red-400/70">TOTAL ALERTS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-orange-500/10 border-orange-500/30" data-testid="card-driver-alerts">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-400" data-testid="text-driver-alerts-count">
                      {driverDocuments.filter(d => {
                        const exp = getExpiryStatus(d.expiryDate);
                        return exp && (exp.status === 'expired' || exp.status === 'expiring_soon');
                      }).length}
                    </div>
                    <div className="text-xs text-orange-400/70">DRIVER ALERTS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-blue-500/10 border-blue-500/30" data-testid="card-vehicle-alerts">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Car className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-400" data-testid="text-vehicle-alerts-count">
                      {vehicleDocuments.filter(d => {
                        const exp = getExpiryStatus(d.expiryDate);
                        return exp && (exp.status === 'expired' || exp.status === 'expiring_soon');
                      }).length}
                    </div>
                    <div className="text-xs text-blue-400/70">VEHICLE ALERTS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-purple-500/10 border-purple-500/30" data-testid="card-active-jobs">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-400" data-testid="text-active-jobs-count">{bookings.filter(b => b.status === 'in_progress').length}</div>
                    <div className="text-xs text-purple-400/70">ACTIVE JOBS</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Driver Status Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-green-500/10 border-green-500/30" data-testid="card-drivers-engaged">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-green-400 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    Drivers Engaged (<span data-testid="text-engaged-count">{drivers.filter(d => d.status === 'busy').length}</span>)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-32 overflow-y-auto">
                  {drivers.filter(d => d.status === 'busy').map(driver => (
                    <div key={driver.id} className="flex items-center justify-between text-sm p-2 bg-white/5 rounded">
                      <span className="text-white/80">{driver.name}</span>
                      <Badge className="bg-green-500/20 text-green-400 text-xs">{driver.vehiclePlate}</Badge>
                    </div>
                  ))}
                  {drivers.filter(d => d.status === 'busy').length === 0 && (
                    <p className="text-white/40 text-xs text-center py-2">No drivers engaged</p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-yellow-500/10 border-yellow-500/30" data-testid="card-drivers-waiting">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-yellow-400 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-400" />
                    Drivers Waiting (<span data-testid="text-waiting-count">{drivers.filter(d => d.status === 'available').length}</span>)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-32 overflow-y-auto">
                  {drivers.filter(d => d.status === 'available').map(driver => (
                    <div key={driver.id} className="flex items-center justify-between text-sm p-2 bg-white/5 rounded">
                      <span className="text-white/80">{driver.name}</span>
                      <Badge className="bg-yellow-500/20 text-yellow-400 text-xs">{driver.vehicleType}</Badge>
                    </div>
                  ))}
                  {drivers.filter(d => d.status === 'available').length === 0 && (
                    <p className="text-white/40 text-xs text-center py-2">No drivers available</p>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-gray-500/10 border-gray-500/30" data-testid="card-drivers-offline">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-gray-400 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-gray-400" />
                    On Break / Offline (<span data-testid="text-offline-count">{drivers.filter(d => d.status === 'offline').length}</span>)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-32 overflow-y-auto">
                  {drivers.filter(d => d.status === 'offline').map(driver => (
                    <div key={driver.id} className="flex items-center justify-between text-sm p-2 bg-white/5 rounded">
                      <span className="text-white/80">{driver.name}</span>
                      <Badge className="bg-gray-500/20 text-gray-400 text-xs">Offline</Badge>
                    </div>
                  ))}
                  {drivers.filter(d => d.status === 'offline').length === 0 && (
                    <p className="text-white/40 text-xs text-center py-2">No drivers offline</p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Upcoming Pickups - SLA Alert */}
            {(() => {
              const now = new Date();
              const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
              const upcomingJobs = bookings.filter(b => {
                if (b.status === 'completed' || b.status === 'cancelled') return false;
                const pickupTime = new Date(b.pickupDate);
                return pickupTime >= now && pickupTime <= twoHoursLater;
              });
              
              if (upcomingJobs.length === 0) return null;
              
              return (
                <Card className="bg-orange-500/10 border-orange-500/30" data-testid="card-upcoming-pickups">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-orange-400 flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Upcoming Pickups - Next 2 Hours ({upcomingJobs.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {upcomingJobs.slice(0, 5).map(job => {
                        const pickupTime = new Date(job.pickupDate);
                        const minutesUntil = Math.round((pickupTime.getTime() - now.getTime()) / 60000);
                        const isUrgent = minutesUntil <= 30;
                        
                        return (
                          <div 
                            key={job.id} 
                            className={`p-3 rounded-lg border flex items-center justify-between ${
                              isUrgent ? 'bg-red-500/20 border-red-500/30' : 'bg-orange-500/10 border-orange-500/20'
                            }`}
                            data-testid={`upcoming-job-${job.id}`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className={`font-bold ${isUrgent ? 'text-red-400' : 'text-orange-400'}`}>
                                  {minutesUntil} min
                                </span>
                                <span className="text-white font-medium">{job.bookingRef}</span>
                                <Badge className={`text-xs ${
                                  job.driverId ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                                }`}>
                                  {job.driverId ? 'Assigned' : 'UNASSIGNED'}
                                </Badge>
                              </div>
                              <div className="text-sm text-white/60 mt-1">
                                <MapPin className="w-3 h-3 inline mr-1" />
                                {job.pickupAddress?.substring(0, 40)}...
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-white/10 text-white hover:bg-white/10"
                                onClick={() => {
                                  setEditingJob(job);
                                  setShowJobEdit(true);
                                }}
                                data-testid={`button-edit-upcoming-${job.id}`}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              {!job.driverId && (
                                <Button
                                  size="sm"
                                  className="bg-primary text-black hover:bg-primary/90"
                                  onClick={() => {
                                    setEditingJob(job);
                                    setShowJobEdit(true);
                                  }}
                                  data-testid={`button-assign-upcoming-${job.id}`}
                                >
                                  Assign
                                </Button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })()}

            {/* Next Upcoming Booking Timer */}
            {uncoveredBookingsData.nextBooking && (
              <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/30" data-testid="card-next-booking-timer">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <div className="text-sm text-blue-400/70 font-medium">NEXT BOOKING</div>
                        <div className="text-white font-bold">{uncoveredBookingsData.nextBooking.bookingRef}</div>
                        <div className="text-xs text-white/60">
                          {format(new Date(uncoveredBookingsData.nextBooking.pickupDate), "PPp")}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-blue-400/70 mb-1">TIME LEFT</div>
                      <div className="font-mono text-2xl font-bold text-blue-400" data-testid="text-countdown">
                        {String(uncoveredBookingsData.countdown.hours).padStart(2, '0')}:
                        {String(uncoveredBookingsData.countdown.minutes).padStart(2, '0')}:
                        {String(uncoveredBookingsData.countdown.seconds).padStart(2, '0')}
                      </div>
                      <Badge className={uncoveredBookingsData.nextBooking.driverId ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                        {uncoveredBookingsData.nextBooking.driverId ? 'ASSIGNED' : 'UNASSIGNED'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Uncovered Bookings Tabs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Uncovered Today */}
              <Card className={`border ${uncoveredBookingsData.uncoveredToday.length > 0 ? 'bg-red-500/10 border-red-500/30' : 'bg-white/5 border-white/10'}`} data-testid="card-uncovered-today">
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-medium flex items-center gap-2 ${uncoveredBookingsData.uncoveredToday.length > 0 ? 'text-red-400' : 'text-white/60'}`}>
                    <AlertTriangle className="w-4 h-4" />
                    Uncovered Today ({uncoveredBookingsData.uncoveredToday.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-40 overflow-y-auto">
                  {uncoveredBookingsData.uncoveredToday.length === 0 ? (
                    <p className="text-white/40 text-xs text-center py-2">All bookings covered</p>
                  ) : (
                    uncoveredBookingsData.uncoveredToday.map(booking => (
                      <div 
                        key={booking.id}
                        className="p-2 bg-white/5 rounded text-sm cursor-pointer hover:bg-white/10"
                        onClick={() => {
                          setAssigningBooking(booking);
                          setShowAssignDriver(true);
                        }}
                        data-testid={`uncovered-today-${booking.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-primary text-xs">{booking.bookingRef}</span>
                          <span className="text-xs text-white/60">
                            {format(new Date(booking.pickupDate), "HH:mm")}
                          </span>
                        </div>
                        <div className="text-xs text-white/50 truncate">{booking.pickupAddress}</div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Uncovered Tomorrow */}
              <Card className={`border ${uncoveredBookingsData.uncoveredTomorrow.length > 0 ? 'bg-amber-500/10 border-amber-500/30' : 'bg-white/5 border-white/10'}`} data-testid="card-uncovered-tomorrow">
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-medium flex items-center gap-2 ${uncoveredBookingsData.uncoveredTomorrow.length > 0 ? 'text-amber-400' : 'text-white/60'}`}>
                    <Clock className="w-4 h-4" />
                    Uncovered Tomorrow ({uncoveredBookingsData.uncoveredTomorrow.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-40 overflow-y-auto">
                  {uncoveredBookingsData.uncoveredTomorrow.length === 0 ? (
                    <p className="text-white/40 text-xs text-center py-2">All bookings covered</p>
                  ) : (
                    uncoveredBookingsData.uncoveredTomorrow.map(booking => (
                      <div 
                        key={booking.id}
                        className="p-2 bg-white/5 rounded text-sm cursor-pointer hover:bg-white/10"
                        onClick={() => {
                          setAssigningBooking(booking);
                          setShowAssignDriver(true);
                        }}
                        data-testid={`uncovered-tomorrow-${booking.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-primary text-xs">{booking.bookingRef}</span>
                          <span className="text-xs text-white/60">
                            {format(new Date(booking.pickupDate), "HH:mm")}
                          </span>
                        </div>
                        <div className="text-xs text-white/50 truncate">{booking.pickupAddress}</div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Uncovered Day 3 */}
              <Card className={`border ${uncoveredBookingsData.uncoveredDay3.length > 0 ? 'bg-yellow-500/10 border-yellow-500/30' : 'bg-white/5 border-white/10'}`} data-testid="card-uncovered-day3">
                <CardHeader className="pb-2">
                  <CardTitle className={`text-sm font-medium flex items-center gap-2 ${uncoveredBookingsData.uncoveredDay3.length > 0 ? 'text-yellow-400' : 'text-white/60'}`}>
                    <Clock className="w-4 h-4" />
                    Uncovered Day 3 ({uncoveredBookingsData.uncoveredDay3.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-40 overflow-y-auto">
                  {uncoveredBookingsData.uncoveredDay3.length === 0 ? (
                    <p className="text-white/40 text-xs text-center py-2">All bookings covered</p>
                  ) : (
                    uncoveredBookingsData.uncoveredDay3.map(booking => (
                      <div 
                        key={booking.id}
                        className="p-2 bg-white/5 rounded text-sm cursor-pointer hover:bg-white/10"
                        onClick={() => {
                          setAssigningBooking(booking);
                          setShowAssignDriver(true);
                        }}
                        data-testid={`uncovered-day3-${booking.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-primary text-xs">{booking.bookingRef}</span>
                          <span className="text-xs text-white/60">
                            {format(new Date(booking.pickupDate), "HH:mm")}
                          </span>
                        </div>
                        <div className="text-xs text-white/50 truncate">{booking.pickupAddress}</div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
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

            {/* Jobs Count */}
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-white/60">JOBS ({filteredBookings.length})</h3>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="bg-primary text-black hover:bg-primary/90"
                  onClick={() => {
                    jobEditForm.reset({
                      customerName: "",
                      customerEmail: "",
                      customerPhone: "",
                      pickupAddress: "",
                      dropoffAddress: "",
                      viaAddress: "",
                      pickupDate: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
                      flightNumber: "",
                      vehicleType: "saloon",
                      passengers: 1,
                      luggage: 0,
                      price: "0",
                      parkingFee: "0",
                      waitCharge: "0",
                      extras: "0",
                      waitAndReturn: false,
                      notes: "",
                      jobComments: "",
                      status: "pending",
                      driverId: "",
                      assignedVehicleId: "",
                      paymentStatus: "pending",
                    });
                    setGeneratedPaymentLink(null);
                    setShowCreateBooking(true);
                  }}
                  data-testid="button-create-booking"
                >
                  <Plus className="w-4 h-4 mr-1" /> Create Booking
                </Button>
                <Button size="sm" variant="outline" className="border-white/20 text-white/60" onClick={refreshAll}>
                  <RefreshCw className="w-4 h-4 mr-1" /> Refresh
                </Button>
              </div>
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
                  <Card 
                    key={booking.id} 
                    className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors cursor-pointer" 
                    data-testid={`card-booking-${booking.id}`}
                    onClick={() => {
                      setEditingJob(booking);
                      jobEditForm.reset({
                        customerName: booking.customerName,
                        customerEmail: booking.customerEmail,
                        customerPhone: booking.customerPhone,
                        pickupAddress: booking.pickupAddress,
                        dropoffAddress: booking.dropoffAddress,
                        viaAddress: (booking as any).viaAddresses?.[0] || "",
                        pickupDate: booking.pickupDate ? format(new Date(booking.pickupDate), "yyyy-MM-dd'T'HH:mm") : "",
                        flightNumber: booking.flightNumber || "",
                        vehicleType: booking.vehicleType,
                        passengers: booking.passengers,
                        luggage: booking.luggage || 0,
                        price: String(booking.price),
                        parkingFee: String((booking as any).parkingFee || "0"),
                        waitCharge: String((booking as any).waitCharge || "0"),
                        extras: String((booking as any).extras || "0"),
                        waitAndReturn: (booking as any).waitAndReturn || false,
                        notes: booking.notes || "",
                        jobComments: (booking as any).jobComments || "",
                        status: booking.status || "pending",
                        driverId: booking.driverId || "",
                        assignedVehicleId: (booking as any).assignedVehicleId || "",
                        paymentStatus: (booking as any).paymentStatus || "pending",
                      });
                      setShowJobEdit(true);
                    }}
                  >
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
                                type="button"
                                size="sm" 
                                variant="outline"
                                className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  updateStatusMutation.mutate({ id: booking.id, status: "confirmed" });
                                }}
                                data-testid={`button-confirm-${booking.id}`}
                              >
                                <CheckCircle2 className="w-4 h-4 mr-1" /> Confirm
                              </Button>
                              <Button 
                                type="button"
                                size="sm" 
                                variant="outline"
                                className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  updateStatusMutation.mutate({ id: booking.id, status: "cancelled" });
                                }}
                                data-testid={`button-cancel-${booking.id}`}
                              >
                                <XCircle className="w-4 h-4 mr-1" /> Cancel
                              </Button>
                            </>
                          )}
                          
                          {booking.status === "confirmed" && (
                            <Button 
                              type="button"
                              size="sm" 
                              className="bg-primary text-black hover:bg-primary/90"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setAssigningBooking(booking);
                                setShowAssignDriver(true);
                              }}
                              data-testid={`button-assign-${booking.id}`}
                            >
                              <UserPlus className="w-4 h-4 mr-1" /> Assign Driver
                            </Button>
                          )}

                          {booking.status === "assigned" && (
                            <Button 
                              type="button"
                              size="sm" 
                              className="bg-orange-500 text-white hover:bg-orange-600"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                updateStatusMutation.mutate({ id: booking.id, status: "in_progress" });
                              }}
                              data-testid={`button-start-${booking.id}`}
                            >
                              Start Trip
                            </Button>
                          )}

                          {booking.status === "in_progress" && (
                            <Button 
                              type="button"
                              size="sm" 
                              className="bg-green-500 text-white hover:bg-green-600"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                updateStatusMutation.mutate({ id: booking.id, status: "completed" });
                              }}
                              data-testid={`button-complete-${booking.id}`}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" /> Complete
                            </Button>
                          )}

                          {(booking.status === "completed" || booking.status === "cancelled") && (
                            <Button 
                              type="button"
                              size="sm" 
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setDeletingBooking(booking);
                                setShowDeleteConfirm(true);
                              }}
                              data-testid={`button-delete-${booking.id}`}
                            >
                              <Trash2 className="w-4 h-4 mr-1" /> Delete
                            </Button>
                          )}

                          {booking.status === "on_hold" && (
                            <Button 
                              type="button"
                              size="sm" 
                              className="bg-green-600 text-white hover:bg-green-700"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                resumeBookingMutation.mutate(booking.id);
                              }}
                              data-testid={`button-resume-${booking.id}`}
                            >
                              <Play className="w-4 h-4 mr-1" /> Resume
                            </Button>
                          )}

                          {booking.status === "postponed" && (
                            <Button 
                              type="button"
                              size="sm" 
                              className="bg-blue-600 text-white hover:bg-blue-700"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                updateStatusMutation.mutate({ id: booking.id, status: "confirmed" });
                              }}
                              data-testid={`button-confirm-postponed-${booking.id}`}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-1" /> Confirm New Date
                            </Button>
                          )}

                          {!["completed", "cancelled", "in_progress"].includes(booking.status) && (
                            <>
                              <Button 
                                type="button"
                                size="sm" 
                                variant="outline"
                                className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  setEditingJob(booking);
                                  setShowJobEdit(true);
                                }}
                                data-testid={`button-amend-${booking.id}`}
                              >
                                <Edit2 className="w-4 h-4 mr-1" /> Amend
                              </Button>

                              {booking.status !== "on_hold" && (
                                <Button 
                                  type="button"
                                  size="sm" 
                                  variant="outline"
                                  className="border-orange-500/30 text-orange-400 hover:bg-orange-500/20"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setHoldingBooking(booking);
                                    setShowHoldDialog(true);
                                  }}
                                  data-testid={`button-hold-${booking.id}`}
                                >
                                  <PauseCircle className="w-4 h-4 mr-1" /> Hold
                                </Button>
                              )}

                              {booking.status !== "postponed" && (
                                <Button 
                                  type="button"
                                  size="sm" 
                                  variant="outline"
                                  className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setPostponingBooking(booking);
                                    setShowPostponeDialog(true);
                                  }}
                                  data-testid={`button-postpone-${booking.id}`}
                                >
                                  <Calendar className="w-4 h-4 mr-1" /> Postpone
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* DRIVERS TAB */}
          <TabsContent value="drivers" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Registered Drivers</h2>
              <Dialog open={showAddDriver} onOpenChange={setShowAddDriver}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 text-white hover:bg-blue-700" data-testid="button-add-driver">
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
                              <Input placeholder="John Smith" className="bg-white/5 border-white/10" data-testid="input-driver-name" {...field} />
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
                                <Input placeholder="07123 456789" className="bg-white/5 border-white/10" data-testid="input-driver-phone" {...field} />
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
                                <Input placeholder="john@email.com" className="bg-white/5 border-white/10" data-testid="input-driver-email" {...field} />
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
                            <FormLabel>TFL License Number</FormLabel>
                            <FormControl>
                              <Input placeholder="PHV-123456" className="bg-white/5 border-white/10" data-testid="input-driver-license" {...field} />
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
                                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-driver-vehicletype">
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
                                <Input placeholder="AB12 CDE" className="bg-white/5 border-white/10" data-testid="input-driver-plate" {...field} />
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
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No drivers registered yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {drivers.map((driver) => (
                  <Card key={driver.id} className="bg-white/5 border-white/10" data-testid={`card-driver-${driver.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{driver.name}</h3>
                          <p className="text-sm text-white/60">{driver.licenseNumber}</p>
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
                          <Car className="w-4 h-4" /> {driver.vehicleType} • {driver.vehiclePlate}
                        </div>
                      </div>

                      <div className="flex gap-2 mt-4">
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
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                          onClick={() => deleteDriverMutation.mutate(driver.id)}
                          data-testid={`button-delete-driver-${driver.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* VEHICLES TAB */}
          <TabsContent value="vehicles" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Registered Vehicles</h2>
              <Dialog open={showAddVehicle} onOpenChange={setShowAddVehicle}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 text-white hover:bg-blue-700" data-testid="button-add-vehicle">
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
                              <FormLabel>Registration</FormLabel>
                              <FormControl>
                                <Input placeholder="AB12 CDE" className="bg-white/5 border-white/10" data-testid="input-vehicle-reg" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={vehicleForm.control}
                          name="color"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Color</FormLabel>
                              <FormControl>
                                <Input placeholder="Black" className="bg-white/5 border-white/10" data-testid="input-vehicle-color" {...field} />
                              </FormControl>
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
                                <SelectItem value="">No driver</SelectItem>
                                {drivers.map((driver) => (
                                  <SelectItem key={driver.id} value={driver.id}>{driver.name}</SelectItem>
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

            {vehicles.length === 0 ? (
              <div className="text-center py-12 text-white/60">
                <Car className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No vehicles registered yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {vehicles.map((vehicle) => (
                  <Card key={vehicle.id} className="bg-white/5 border-white/10" data-testid={`card-vehicle-${vehicle.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-bold text-white">{vehicle.make} {vehicle.model}</h3>
                          <p className="text-sm text-primary font-mono">{vehicle.registrationNumber}</p>
                        </div>
                        <Badge className={vehicle.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-amber-500/20 text-amber-400'}>
                          {vehicle.status}
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        {vehicle.color && (
                          <div className="text-white/60">Color: {vehicle.color}</div>
                        )}
                        {vehicle.year && (
                          <div className="text-white/60">Year: {vehicle.year}</div>
                        )}
                        <div className="text-white/60">
                          Driver: {vehicle.driverId ? getDriverName(vehicle.driverId) : 'Unassigned'}
                        </div>
                      </div>

                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-4 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteVehicleMutation.mutate(vehicle.id)}
                        data-testid={`button-delete-vehicle-${vehicle.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* PRICING TAB */}
          <TabsContent value="pricing" className="space-y-6">
            {/* Vehicle Types */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Car className="w-5 h-5" /> Vehicle Types & Pricing
                </CardTitle>
                <Dialog open={showAddVehicleType} onOpenChange={setShowAddVehicleType}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-vehicle-type">
                      <Plus className="w-4 h-4 mr-2" /> Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add Vehicle Type</DialogTitle>
                    </DialogHeader>
                    <Form {...vehicleTypeForm}>
                      <form onSubmit={vehicleTypeForm.handleSubmit((data) => createVehicleTypeMutation.mutate(data))} className="space-y-4 mt-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={vehicleTypeForm.control}
                            name="name"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>System Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="saloon" className="bg-white/5 border-white/10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={vehicleTypeForm.control}
                            name="displayName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Display Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Standard Saloon" className="bg-white/5 border-white/10" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={vehicleTypeForm.control}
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
                            control={vehicleTypeForm.control}
                            name="pricePerMile"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Per Mile (£)</FormLabel>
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
                            control={vehicleTypeForm.control}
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
                            control={vehicleTypeForm.control}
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
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createVehicleTypeMutation.isPending}
                        >
                          {createVehicleTypeMutation.isPending ? "Adding..." : "Add Vehicle Type"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {vehicleTypes.map((vt) => (
                    <div key={vt.id} className="p-4 rounded-lg bg-white/5 border border-white/10" data-testid={`card-vehicle-type-${vt.id}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-bold text-white">{vt.displayName}</h4>
                          <p className="text-sm text-white/60">{vt.name}</p>
                        </div>
                        <Badge className={vt.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                          {vt.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="text-sm text-white/60 space-y-1">
                        <div>Base: £{vt.basePrice} | Per Mile: £{vt.pricePerMile}</div>
                        <div>{vt.maxPassengers} passengers, {vt.maxLuggage} luggage</div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteVehicleTypeMutation.mutate(vt.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Mileage Rates */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5" /> Mileage Rates
                </CardTitle>
                <Dialog open={showAddMileage} onOpenChange={setShowAddMileage}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-mileage">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                                <Input placeholder="Standard Rate" className="bg-white/5 border-white/10" {...field} />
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
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createMileageMutation.isPending}
                        >
                          {createMileageMutation.isPending ? "Adding..." : "Add Rate"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {mileageRates.map((rate) => (
                    <div key={rate.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-white">{rate.name}</h4>
                        <Badge className={rate.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                          {rate.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="text-sm text-white/60">
                        £{rate.ratePerMile}/mile • Min £{rate.minimumFare}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteMileageMutation.mutate(rate.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Postcode Zones */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5" /> Postcode Zones
                </CardTitle>
                <Dialog open={showAddZone} onOpenChange={setShowAddZone}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-zone">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                                <Input placeholder="Central London" className="bg-white/5 border-white/10" {...field} />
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
                              <FormLabel>Postcode Prefix</FormLabel>
                              <FormControl>
                                <Input placeholder="W1, SW1" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createZoneMutation.isPending}
                        >
                          {createZoneMutation.isPending ? "Adding..." : "Add Zone"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {postcodeZones.map((zone) => (
                    <div key={zone.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <h4 className="font-bold text-white">{zone.zoneName}</h4>
                      <p className="text-sm text-primary font-mono">{zone.postcodePrefix}</p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deleteZoneMutation.mutate(zone.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Zone-to-Zone Prices */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <PoundSterling className="w-5 h-5" /> Zone-to-Zone Prices
                </CardTitle>
                <Dialog open={showAddPrice} onOpenChange={setShowAddPrice}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-price">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                              <FormLabel>Price (£)</FormLabel>
                              <FormControl>
                                <Input placeholder="50.00" className="bg-white/5 border-white/10" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createPriceMutation.isPending}
                        >
                          {createPriceMutation.isPending ? "Adding..." : "Add Price"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {postcodePrices.map((price) => (
                    <div key={price.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <div className="text-sm text-white/60 mb-2">
                        {getZoneName(price.fromZoneId)} → {getZoneName(price.toZoneId)}
                      </div>
                      <div className="text-2xl font-bold text-primary">£{price.basePrice}</div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deletePriceMutation.mutate(price.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Promotions */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Tag className="w-5 h-5" /> Promotions
                </CardTitle>
                <Dialog open={showAddPromo} onOpenChange={setShowAddPromo}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-promo">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                                  <Input placeholder="SAVE20" className="bg-white/5 border-white/10 uppercase" {...field} />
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
                                <FormLabel>Type</FormLabel>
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
                        <Button 
                          type="submit" 
                          className="w-full bg-primary text-black hover:bg-primary/90"
                          disabled={createPromoMutation.isPending}
                        >
                          {createPromoMutation.isPending ? "Adding..." : "Add Promotion"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {promotions.map((promo) => (
                    <div key={promo.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold font-mono text-primary text-lg">{promo.code}</h4>
                        <Badge className={promo.isActive ? "bg-green-500/20 text-green-400" : "bg-gray-500/20 text-gray-400"}>
                          {promo.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <div className="text-white font-semibold">
                        {promo.discountType === "percentage" ? `${promo.discountValue}% off` : `£${promo.discountValue} off`}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-3 border-red-500/30 text-red-400 hover:bg-red-500/20"
                        onClick={() => deletePromoMutation.mutate(promo.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* DOCUMENTS TAB */}
          <TabsContent value="documents" className="space-y-6">
            {/* Driver Documents */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5" /> Driver Documents (TFL Compliance)
                </CardTitle>
                <Dialog open={showAddDriverDoc} onOpenChange={setShowAddDriverDoc}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-driver-doc">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select type" />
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
                              <FormLabel>Expiry Date</FormLabel>
                              <FormControl>
                                <Input type="date" className="bg-white/5 border-white/10" {...field} />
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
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
                        >
                          {createDriverDocMutation.isPending ? "Adding..." : "Add Document"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-white/60 font-medium">Driver</th>
                        <th className="text-left py-3 px-4 text-white/60 font-medium">Document</th>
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
                                  {expiryInfo && expiryInfo.status !== 'valid' && (
                                    <Badge className={expiryInfo.color}>
                                      {expiryInfo.status === 'expired' ? 'Expired' : `${expiryInfo.days}d`}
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
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-white/10 text-white/60 hover:bg-white/10"
                                  onClick={() => deleteDriverDocMutation.mutate(doc.id)}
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
              </CardContent>
            </Card>

            {/* Vehicle Documents */}
            <Card className="bg-white/5 border-white/10">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <Shield className="w-5 h-5" /> Vehicle Documents (TFL Compliance)
                </CardTitle>
                <Dialog open={showAddVehicleDoc} onOpenChange={setShowAddVehicleDoc}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="bg-primary text-black hover:bg-primary/90" data-testid="button-add-vehicle-doc">
                      <Plus className="w-4 h-4 mr-2" /> Add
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
                                    <SelectValue placeholder="Select type" />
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
                              <FormLabel>Expiry Date</FormLabel>
                              <FormControl>
                                <Input type="date" className="bg-white/5 border-white/10" {...field} />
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
                                  <SelectTrigger className="bg-white/5 border-white/10">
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
                        >
                          {createVehicleDocMutation.isPending ? "Adding..." : "Add Document"}
                        </Button>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 px-4 text-white/60 font-medium">Vehicle</th>
                        <th className="text-left py-3 px-4 text-white/60 font-medium">Document</th>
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
                                  {expiryInfo && expiryInfo.status !== 'valid' && (
                                    <Badge className={expiryInfo.color}>
                                      {expiryInfo.status === 'expired' ? 'Expired' : `${expiryInfo.days}d`}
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
                                  >
                                    <X className="w-4 h-4" />
                                  </Button>
                                )}
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-white/10 text-white/60 hover:bg-white/10"
                                  onClick={() => deleteVehicleDocMutation.mutate(doc.id)}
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
              </CardContent>
            </Card>
          </TabsContent>

          {/* AUTO SEO TAB */}
          <TabsContent value="seo" className="space-y-6" data-testid="seo-tab-content">
            {/* Website URL Bar - Add New Website */}
            <Card className="bg-gradient-to-r from-primary/20 to-blue-500/20 border-primary/30" data-testid="card-add-website">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-primary" />
                  Add Website to Promote
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-1">
                    <label className="text-sm text-white/70 mb-1 block">Website Name</label>
                    <Input
                      placeholder="My Business"
                      value={newWebsiteName}
                      onChange={(e) => setNewWebsiteName(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      data-testid="input-website-name"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-sm text-white/70 mb-1 block">Website URL</label>
                    <Input
                      placeholder="https://example.com"
                      value={newWebsiteUrl}
                      onChange={(e) => setNewWebsiteUrl(e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                      data-testid="input-website-url"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={() => {
                        if (newWebsiteUrl && newWebsiteName) {
                          const keywords = newWebsiteKeywords.split(',').map(k => k.trim()).filter(k => k);
                          addSeoWebsiteMutation.mutate({
                            url: newWebsiteUrl,
                            displayName: newWebsiteName,
                            targetKeywords: keywords,
                          });
                        }
                      }}
                      disabled={!newWebsiteUrl || !newWebsiteName || addSeoWebsiteMutation.isPending}
                      className="w-full bg-primary text-black hover:bg-primary/90 font-bold"
                      data-testid="button-add-website"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      {addSeoWebsiteMutation.isPending ? "Adding..." : "Start SEO Campaign"}
                    </Button>
                  </div>
                </div>
                <div className="mt-3">
                  <label className="text-sm text-white/70 mb-1 block">Target Keywords (comma separated)</label>
                  <Input
                    placeholder="airport transfer, london taxi, heathrow pickup"
                    value={newWebsiteKeywords}
                    onChange={(e) => setNewWebsiteKeywords(e.target.value)}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                    data-testid="input-website-keywords"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Saved Websites */}
            {seoWebsites.length > 0 && (
              <Card className="bg-white/5 border-white/10" data-testid="card-saved-websites">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-blue-400" />
                    Saved Websites ({seoWebsites.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {seoWebsites.map((website: any) => (
                    <div key={website.id} className="p-4 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between" data-testid={`website-${website.id}`}>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4 text-primary" />
                          <span className="font-medium text-white">{website.displayName}</span>
                          <Badge className={`text-xs ${website.status === 'active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                            {website.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-white/60 mt-1">{website.url}</p>
                        <div className="flex gap-4 mt-2 text-xs text-white/40">
                          <span>Tasks: {website.totalTasks || 0}</span>
                          <span>Last Run: {website.lastRunAt ? format(new Date(website.lastRunAt), 'MMM d, HH:mm') : 'Never'}</span>
                          {website.targetKeywords?.length > 0 && (
                            <span className="text-primary">Keywords: {website.targetKeywords.join(', ')}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-primary/30 text-primary hover:bg-primary/20"
                          onClick={() => runSeoWebsiteMutation.mutate(website.id)}
                          disabled={runSeoWebsiteMutation.isPending}
                          data-testid={`button-run-seo-${website.id}`}
                        >
                          <Zap className="w-4 h-4 mr-1" />
                          Run SEO
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                          onClick={() => deleteSeoWebsiteMutation.mutate(website.id)}
                          data-testid={`button-delete-website-${website.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* SEO Engine Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="bg-green-500/10 border-green-500/30" data-testid="card-seo-active">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400" data-testid="text-seo-active-count">
                      {seoTasks.filter(t => t.status === 'active').length}
                    </div>
                    <div className="text-xs text-green-400/70">ACTIVE TASKS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-blue-500/10 border-blue-500/30" data-testid="card-seo-assets">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-400" data-testid="text-seo-assets-count">
                      {seoAssets.length}
                    </div>
                    <div className="text-xs text-blue-400/70">ASSETS GENERATED</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-purple-500/10 border-purple-500/30" data-testid="card-seo-deployed">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-400" data-testid="text-seo-deployed-count">
                      {seoAssets.filter(a => a.isDeployed).length}
                    </div>
                    <div className="text-xs text-purple-400/70">ASSETS DEPLOYED</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-yellow-500/10 border-yellow-500/30" data-testid="card-seo-activity">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400" data-testid="text-seo-activity-count">
                      {seoActivity.length}
                    </div>
                    <div className="text-xs text-yellow-400/70">RECENT ACTIONS</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Automation Tasks */}
              <Card className="bg-white/5 border-white/10" data-testid="card-seo-tasks">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Zap className="w-5 h-5 text-primary" />
                    SEO Automation Tasks
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                  {seoTasks.map(task => (
                    <div key={task.id} className="p-3 bg-white/5 rounded-lg border border-white/10" data-testid={`seo-task-${task.id}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white">{task.name}</span>
                            <Badge className={`text-xs ${
                              task.status === 'active' ? 'bg-green-500/20 text-green-400' :
                              task.status === 'running' ? 'bg-blue-500/20 text-blue-400' :
                              task.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-gray-500/20 text-gray-400'
                            }`}>
                              {task.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-white/60 mt-1">{task.description}</p>
                          <div className="flex gap-4 mt-2 text-xs text-white/40">
                            <span>Last: {task.lastRun ? format(new Date(task.lastRun), 'MMM d, HH:mm') : 'Never'}</span>
                            <span>Next: {task.nextRun ? format(new Date(task.nextRun), 'MMM d, HH:mm') : 'N/A'}</span>
                            <span className="text-green-400">{task.successCount || 0} runs</span>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-primary/30 text-primary hover:bg-primary/20"
                            onClick={() => runSeoTaskMutation.mutate(task.id)}
                            disabled={runSeoTaskMutation.isPending}
                            data-testid={`button-run-seo-task-${task.id}`}
                          >
                            <Play className="w-3 h-3" />
                          </Button>
                          {task.status === 'active' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20"
                              onClick={() => pauseSeoTaskMutation.mutate(task.id)}
                              data-testid={`button-pause-seo-task-${task.id}`}
                            >
                              <Pause className="w-3 h-3" />
                            </Button>
                          ) : task.status === 'paused' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                              onClick={() => resumeSeoTaskMutation.mutate(task.id)}
                              data-testid={`button-resume-seo-task-${task.id}`}
                            >
                              <Play className="w-3 h-3" />
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  ))}
                  {seoTasks.length === 0 && (
                    <div className="text-center py-8 text-white/60">
                      <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No SEO tasks configured</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Activity Feed */}
              <Card className="bg-white/5 border-white/10" data-testid="card-seo-activity-feed">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-blue-400" />
                    Real-Time Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                  {seoActivity.map(log => (
                    <div key={log.id} className={`p-3 rounded-lg border ${
                      log.status === 'success' ? 'bg-green-500/10 border-green-500/20' :
                      log.status === 'error' ? 'bg-red-500/10 border-red-500/20' :
                      'bg-white/5 border-white/10'
                    }`} data-testid={`seo-activity-${log.id}`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {log.status === 'success' ? (
                              <CheckCircle2 className="w-4 h-4 text-green-400" />
                            ) : log.status === 'error' ? (
                              <XCircle className="w-4 h-4 text-red-400" />
                            ) : (
                              <Activity className="w-4 h-4 text-blue-400" />
                            )}
                            <span className="text-sm font-medium text-white">{log.action}</span>
                          </div>
                          <p className="text-xs text-white/60 mt-1">{log.description}</p>
                        </div>
                        <span className="text-xs text-white/40 whitespace-nowrap">
                          {log.createdAt ? format(new Date(log.createdAt), 'HH:mm:ss') : ''}
                        </span>
                      </div>
                    </div>
                  ))}
                  {seoActivity.length === 0 && (
                    <div className="text-center py-8 text-white/60">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No activity yet - SEO engine is starting up</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Generated Assets */}
            <Card className="bg-white/5 border-white/10" data-testid="card-seo-assets-list">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-purple-400" />
                  Generated SEO Assets
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-white/60 border-b border-white/10">
                        <th className="text-left py-2 px-3">Asset</th>
                        <th className="text-left py-2 px-3">Type</th>
                        <th className="text-left py-2 px-3">Status</th>
                        <th className="text-left py-2 px-3">Created</th>
                        <th className="text-left py-2 px-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {seoAssets.map(asset => (
                        <tr key={asset.id} className="border-b border-white/5" data-testid={`seo-asset-${asset.id}`}>
                          <td className="py-3 px-3">
                            <span className="text-white font-medium">{asset.name}</span>
                          </td>
                          <td className="py-3 px-3">
                            <Badge className="bg-white/10 text-white/80">{asset.assetType}</Badge>
                          </td>
                          <td className="py-3 px-3">
                            <Badge className={`${
                              asset.isDeployed ? 'bg-green-500/20 text-green-400' :
                              asset.status === 'ready' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {asset.isDeployed ? 'Deployed' : asset.status}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-white/60">
                            {asset.createdAt ? format(new Date(asset.createdAt), 'MMM d, HH:mm') : ''}
                          </td>
                          <td className="py-3 px-3">
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                                onClick={() => toast({ title: "Asset Preview", description: asset.content?.slice(0, 200) || "No content" })}
                                data-testid={`button-preview-asset-${asset.id}`}
                              >
                                <Eye className="w-3 h-3" />
                              </Button>
                              {!asset.isDeployed && asset.status === 'ready' && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                                  onClick={() => deploySeoAssetMutation.mutate(asset.id)}
                                  data-testid={`button-deploy-asset-${asset.id}`}
                                >
                                  <TrendingUp className="w-3 h-3 mr-1" /> Deploy
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {seoAssets.length === 0 && (
                    <div className="text-center py-12 text-white/60">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No SEO assets generated yet</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Marketing Initiatives Info */}
            <Card className="bg-gradient-to-r from-primary/10 to-blue-500/10 border-primary/30" data-testid="card-seo-info">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Auto SEO Engine</h3>
                    <p className="text-white/70 text-sm mb-4">
                      The SEO engine automatically generates and manages your search engine optimization assets. 
                      It creates sitemaps, optimizes meta tags, generates schema markup for rich snippets, 
                      tracks keywords, and drafts social media content - all running automatically in the background.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-green-500/20 text-green-400">Sitemap Generation</Badge>
                      <Badge className="bg-blue-500/20 text-blue-400">Meta Tag Optimization</Badge>
                      <Badge className="bg-purple-500/20 text-purple-400">Schema Markup</Badge>
                      <Badge className="bg-yellow-500/20 text-yellow-400">Keyword Tracking</Badge>
                      <Badge className="bg-orange-500/20 text-orange-400">Social Media Drafts</Badge>
                      <Badge className="bg-pink-500/20 text-pink-400">Page Speed Monitoring</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Auto-Blog Generation Section */}
            <Card className="bg-white/5 border-white/10" data-testid="card-seo-blogs">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-400" />
                    Auto-Blog Generator
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => setShowAddBlog(true)}
                    data-testid="button-add-blog"
                  >
                    <Plus className="w-4 h-4 mr-1" /> New Blog Post
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {seoBlogs.map(blog => (
                    <div
                      key={blog.id}
                      className="bg-white/5 border border-white/10 rounded-lg p-4"
                      data-testid={`blog-card-${blog.id}`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="text-white font-medium line-clamp-2">{blog.title}</h4>
                        <Badge className={blog.isPublished ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}>
                          {blog.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                      </div>
                      {blog.category && (
                        <Badge className="bg-blue-500/20 text-blue-400 mb-2">{blog.category}</Badge>
                      )}
                      <p className="text-white/60 text-sm line-clamp-2 mb-3">{blog.excerpt || blog.content?.slice(0, 100)}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white/40">
                          {blog.createdAt ? format(new Date(blog.createdAt), 'dd MMM yyyy') : ''}
                        </span>
                        <div className="flex gap-2">
                          {!blog.isPublished && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/20 h-7 px-2"
                              onClick={() => publishSeoBlogMutation.mutate(blog.id)}
                              data-testid={`button-publish-blog-${blog.id}`}
                            >
                              <Check className="w-3 h-3" />
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="border-red-500/30 text-red-400 hover:bg-red-500/20 h-7 px-2"
                            onClick={() => deleteSeoBlogMutation.mutate(blog.id)}
                            data-testid={`button-delete-blog-${blog.id}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {seoBlogs.length === 0 && (
                    <div className="col-span-full text-center py-8 text-white/60">
                      <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No blog posts yet. Create your first blog post.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Advertising Management Section */}
            <Card className="bg-white/5 border-white/10" data-testid="card-ads-management">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-purple-400" />
                    Advertising Accounts
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-purple-500/30 text-purple-400 hover:bg-purple-500/20"
                      onClick={() => setShowAddAdAccount(true)}
                      data-testid="button-add-ad-account"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Connect Account
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="bg-purple-600 hover:bg-purple-700"
                      onClick={() => setShowAddCampaign(true)}
                      data-testid="button-add-campaign"
                    >
                      <Plus className="w-4 h-4 mr-1" /> New Campaign
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Ad Accounts List */}
                <div>
                  <h4 className="text-white/80 text-sm font-medium mb-3">Connected Platforms</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                    {adAccounts.map(account => (
                      <div
                        key={account.id}
                        className="bg-white/5 border border-white/10 rounded-lg p-3"
                        data-testid={`ad-account-${account.id}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-white font-medium text-sm">{account.accountName}</span>
                          <Badge className={account.isConnected ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}>
                            {account.isConnected ? 'Connected' : 'Pending'}
                          </Badge>
                        </div>
                        <div className="text-xs text-white/60">{account.platform?.replace('_', ' ').toUpperCase()}</div>
                        {account.totalImpressions && (
                          <div className="mt-2 text-xs">
                            <span className="text-white/40">Impressions: </span>
                            <span className="text-white/80">{account.totalImpressions?.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    ))}
                    {adAccounts.length === 0 && (
                      <div className="col-span-full text-center py-4 text-white/60">
                        <p className="text-sm">No ad accounts connected yet</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Campaigns List */}
                <div>
                  <h4 className="text-white/80 text-sm font-medium mb-3">Active Campaigns</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-white/60 border-b border-white/10">
                          <th className="text-left py-2 px-3">Campaign</th>
                          <th className="text-left py-2 px-3">Type</th>
                          <th className="text-left py-2 px-3">Budget</th>
                          <th className="text-left py-2 px-3">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adCampaigns.map(campaign => (
                          <tr key={campaign.id} className="border-b border-white/5" data-testid={`campaign-row-${campaign.id}`}>
                            <td className="py-3 px-3">
                              <span className="text-white font-medium">{campaign.name}</span>
                            </td>
                            <td className="py-3 px-3">
                              <Badge className="bg-white/10 text-white/80">{campaign.type}</Badge>
                            </td>
                            <td className="py-3 px-3 text-white/80">
                              £{parseFloat(campaign.budget || '0').toFixed(2)}
                            </td>
                            <td className="py-3 px-3">
                              <Badge className={`${
                                campaign.status === 'active' ? 'bg-green-500/20 text-green-400' :
                                campaign.status === 'paused' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-gray-500/20 text-gray-400'
                              }`}>
                                {campaign.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {adCampaigns.length === 0 && (
                      <div className="text-center py-8 text-white/60">
                        <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No campaigns created yet</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Charts Section */}
            <Card className="bg-white/5 border-white/10" data-testid="card-performance-dashboard">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                  Performance Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="text-white/60 text-sm">Total Impressions</div>
                    <div className="text-2xl font-bold text-white">
                      {adCampaignMetrics.reduce((sum, m) => sum + (m.impressions || 0), 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="text-white/60 text-sm">Total Clicks</div>
                    <div className="text-2xl font-bold text-white">
                      {adCampaignMetrics.reduce((sum, m) => sum + (m.clicks || 0), 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                    <div className="text-white/60 text-sm">Avg. CPC</div>
                    <div className="text-2xl font-bold text-white">
                      £{(adCampaignMetrics.length > 0 
                        ? adCampaignMetrics.reduce((sum, m) => sum + parseFloat(m.cpc || '0'), 0) / adCampaignMetrics.length 
                        : 0
                      ).toFixed(2)}
                    </div>
                  </div>
                </div>

                {adCampaignMetrics.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <h4 className="text-white/80 text-sm font-medium mb-4">Impressions Over Time</h4>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={adCampaignMetrics.slice(-30).map(m => ({
                            date: m.date ? format(new Date(m.date), 'dd/MM') : '',
                            impressions: m.impressions || 0,
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis dataKey="date" stroke="#666" fontSize={12} />
                            <YAxis stroke="#666" fontSize={12} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                              labelStyle={{ color: '#fff' }}
                            />
                            <Line type="monotone" dataKey="impressions" stroke="#3b82f6" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                      <h4 className="text-white/80 text-sm font-medium mb-4">Clicks Over Time</h4>
                      <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={adCampaignMetrics.slice(-30).map(m => ({
                            date: m.date ? format(new Date(m.date), 'dd/MM') : '',
                            clicks: m.clicks || 0,
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis dataKey="date" stroke="#666" fontSize={12} />
                            <YAxis stroke="#666" fontSize={12} />
                            <Tooltip 
                              contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                              labelStyle={{ color: '#fff' }}
                            />
                            <Line type="monotone" dataKey="clicks" stroke="#22c55e" strokeWidth={2} dot={false} />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-white/60">
                    <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No performance data available yet</p>
                    <p className="text-sm mt-2">Connect ad accounts and run campaigns to see metrics</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TRAFFIC ATTRACTION TAB */}
          <TabsContent value="traffic" className="space-y-6" data-testid="traffic-tab-content">
            {/* Generate Traffic Content CTA */}
            <Card className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border-purple-500/30" data-testid="card-generate-traffic">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-purple-500/20 flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white">Generate Traffic Content</h3>
                      <p className="text-white/60">Auto-create 1 blog post, 5 social posts, and identify 3 backlink opportunities</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    onClick={() => generateTrafficContentMutation.mutate()}
                    disabled={generateTrafficContentMutation.isPending}
                    className="bg-purple-500 hover:bg-purple-600 text-white font-bold px-8 py-3 text-lg"
                    data-testid="button-generate-traffic-content"
                  >
                    <Sparkles className="w-5 h-5 mr-2" />
                    {generateTrafficContentMutation.isPending ? "Generating..." : "Generate Now"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Traffic Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <Card className="bg-blue-500/10 border-blue-500/30" data-testid="card-traffic-channels">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-blue-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-400" data-testid="text-channels-count">{trafficChannels.length}</div>
                    <div className="text-xs text-blue-400/70">CHANNELS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-green-500/10 border-green-500/30" data-testid="card-traffic-directories">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400" data-testid="text-directories-count">{directorySubmissions.length}</div>
                    <div className="text-xs text-green-400/70">DIRECTORIES</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-purple-500/10 border-purple-500/30" data-testid="card-traffic-social">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Share2 className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-400" data-testid="text-social-posts-count">{socialPosts.length}</div>
                    <div className="text-xs text-purple-400/70">SOCIAL POSTS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-orange-500/10 border-orange-500/30" data-testid="card-traffic-backlinks">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                    <Link2 className="w-5 h-5 text-orange-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-400" data-testid="text-backlinks-count">{backlinkOpportunities.length}</div>
                    <div className="text-xs text-orange-400/70">BACKLINKS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-pink-500/10 border-pink-500/30" data-testid="card-traffic-listings">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pink-500/20 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-pink-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-pink-400" data-testid="text-listings-count">{freeListings.length}</div>
                    <div className="text-xs text-pink-400/70">FREE LISTINGS</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-yellow-500/10 border-yellow-500/30" data-testid="card-traffic-monthly">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400" data-testid="text-monthly-traffic">
                      {trafficChannels.reduce((sum, c) => sum + (c.totalVisits || 0), 0)}
                    </div>
                    <div className="text-xs text-yellow-400/70">MONTHLY VISITS</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Directory Submissions Section */}
              <Card className="bg-white/5 border-white/10" data-testid="card-directory-submissions">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-green-400" />
                    Directory Submissions
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowAddDirectory(true)}
                    className="bg-green-500 hover:bg-green-600 text-white"
                    data-testid="button-add-directory"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Directory
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                  {BUSINESS_DIRECTORIES.map((dir, index) => {
                    const submission = directorySubmissions.find(d => d.directoryName === dir.name);
                    return (
                      <div key={index} className="p-3 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between" data-testid={`directory-row-${index}`}>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white">{dir.name}</span>
                            <Badge className={`text-xs ${
                              submission?.submissionStatus === 'approved' ? 'bg-green-500/20 text-green-400' :
                              submission?.submissionStatus === 'submitted' ? 'bg-blue-500/20 text-blue-400' :
                              'bg-gray-500/20 text-gray-400'
                            }`}>
                              {submission?.submissionStatus || 'not listed'}
                            </Badge>
                            {dir.priority === 1 && <Badge className="bg-yellow-500/20 text-yellow-400 text-xs">Priority</Badge>}
                          </div>
                          <p className="text-sm text-white/60">{dir.url}</p>
                          {submission?.submittedAt && (
                            <p className="text-xs text-white/40 mt-1">Submitted: {format(new Date(submission.submittedAt), 'MMM d, yyyy')}</p>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!submission ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-green-500/30 text-green-400 hover:bg-green-500/20"
                              onClick={() => addDirectorySubmissionMutation.mutate({ directoryName: dir.name, directoryUrl: dir.url })}
                              data-testid={`button-submit-directory-${index}`}
                            >
                              <Send className="w-4 h-4 mr-1" /> Submit
                            </Button>
                          ) : submission.listingUrl ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                              onClick={() => window.open(submission.listingUrl!, '_blank')}
                              data-testid={`button-view-listing-${index}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                              onClick={() => deleteDirectoryMutation.mutate(submission.id)}
                              data-testid={`button-delete-directory-${index}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Social Media Posts Section */}
              <Card className="bg-white/5 border-white/10" data-testid="card-social-posts">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Share2 className="w-5 h-5 text-purple-400" />
                    Social Media Posts
                  </CardTitle>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => generateSocialPostsMutation.mutate()}
                      disabled={generateSocialPostsMutation.isPending}
                      className="bg-purple-500 hover:bg-purple-600 text-white"
                      data-testid="button-generate-social-posts"
                    >
                      <Sparkles className="w-4 h-4 mr-1" /> Generate Posts
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setShowAddSocialPost(true)}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                      data-testid="button-add-social-post"
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Post
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                  {socialPosts.length === 0 ? (
                    <div className="text-center py-8 text-white/60">
                      <Share2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No social posts yet</p>
                      <p className="text-sm">Generate posts to share on social media</p>
                    </div>
                  ) : (
                    socialPosts.map((post) => (
                      <div key={post.id} className="p-3 bg-white/5 rounded-lg border border-white/10" data-testid={`social-post-${post.id}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {post.platform === 'facebook' && <Facebook className="w-4 h-4 text-blue-500" />}
                              {post.platform === 'twitter' && <Twitter className="w-4 h-4 text-sky-400" />}
                              {post.platform === 'linkedin' && <Linkedin className="w-4 h-4 text-blue-600" />}
                              {post.platform === 'instagram' && <Instagram className="w-4 h-4 text-pink-500" />}
                              <span className="text-white capitalize">{post.platform}</span>
                              <Badge className={`text-xs ${
                                post.status === 'posted' ? 'bg-green-500/20 text-green-400' :
                                post.status === 'scheduled' ? 'bg-blue-500/20 text-blue-400' :
                                'bg-gray-500/20 text-gray-400'
                              }`}>
                                {post.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-white/80 line-clamp-2">{post.content}</p>
                            {post.hashtags && post.hashtags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2">
                                {post.hashtags.map((tag, i) => (
                                  <span key={i} className="text-xs text-purple-400">#{tag}</span>
                                ))}
                              </div>
                            )}
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                            onClick={() => deleteSocialPostMutation.mutate(post.id)}
                            data-testid={`button-delete-social-${post.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Backlink Opportunities Section */}
              <Card className="bg-white/5 border-white/10" data-testid="card-backlinks">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <Link2 className="w-5 h-5 text-orange-400" />
                    Backlink Opportunities
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowAddBacklink(true)}
                    className="bg-orange-500 hover:bg-orange-600 text-white"
                    data-testid="button-add-backlink"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Backlink
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                  {backlinkOpportunities.length === 0 ? (
                    <div className="text-center py-8 text-white/60">
                      <Link2 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No backlink opportunities yet</p>
                      <p className="text-sm">Add or generate backlink opportunities</p>
                    </div>
                  ) : (
                    backlinkOpportunities.map((backlink) => (
                      <div key={backlink.id} className="p-3 bg-white/5 rounded-lg border border-white/10" data-testid={`backlink-row-${backlink.id}`}>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-white">{backlink.targetDomain}</span>
                              {backlink.domainAuthority && (
                                <Badge className="bg-purple-500/20 text-purple-400 text-xs">DA: {backlink.domainAuthority}</Badge>
                              )}
                              <Badge className={`text-xs ${
                                backlink.outreachStatus === 'acquired' ? 'bg-green-500/20 text-green-400' :
                                backlink.outreachStatus === 'responded' ? 'bg-blue-500/20 text-blue-400' :
                                backlink.outreachStatus === 'contacted' ? 'bg-yellow-500/20 text-yellow-400' :
                                'bg-gray-500/20 text-gray-400'
                              }`}>
                                {backlink.outreachStatus}
                              </Badge>
                            </div>
                            <p className="text-sm text-white/60 truncate">{backlink.targetUrl}</p>
                            {backlink.contactEmail && (
                              <p className="text-xs text-white/40 mt-1">Contact: {backlink.contactEmail}</p>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Select
                              value={backlink.outreachStatus}
                              onValueChange={(status) => updateBacklinkStatusMutation.mutate({ id: backlink.id, status })}
                            >
                              <SelectTrigger className="w-[110px] h-8 bg-white/5 border-white/10 text-white text-xs" data-testid={`select-backlink-status-${backlink.id}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800">
                                <SelectItem value="identified">Identified</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="responded">Responded</SelectItem>
                                <SelectItem value="acquired">Acquired</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:bg-red-500/20 h-8"
                              onClick={() => deleteBacklinkMutation.mutate(backlink.id)}
                              data-testid={`button-delete-backlink-${backlink.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Free Listings Section */}
              <Card className="bg-white/5 border-white/10" data-testid="card-free-listings">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-white flex items-center gap-2">
                    <FileText className="w-5 h-5 text-pink-400" />
                    Free Listings
                  </CardTitle>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setShowAddFreeListing(true)}
                    className="bg-pink-500 hover:bg-pink-600 text-white"
                    data-testid="button-add-free-listing"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Listing
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                  {FREE_LISTING_SITES.map((site, index) => {
                    const listing = freeListings.find(l => l.siteName === site.name);
                    return (
                      <div key={index} className="p-3 bg-white/5 rounded-lg border border-white/10 flex items-center justify-between" data-testid={`listing-row-${index}`}>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-white">{site.name}</span>
                            <Badge className={`text-xs ${
                              listing?.status === 'active' ? 'bg-green-500/20 text-green-400' :
                              listing?.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-gray-500/20 text-gray-400'
                            }`}>
                              {listing?.status || 'not listed'}
                            </Badge>
                            <Badge className="bg-white/10 text-white/60 text-xs">{site.category}</Badge>
                          </div>
                          <p className="text-sm text-white/60">{site.url}</p>
                          {listing && (
                            <div className="flex gap-4 mt-1 text-xs text-white/40">
                              <span>Views: {listing.views || 0}</span>
                              <span>Clicks: {listing.clicks || 0}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          {!listing ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-pink-500/30 text-pink-400 hover:bg-pink-500/20"
                              onClick={() => {
                                setNewListingSite(site.name);
                                setShowAddFreeListing(true);
                              }}
                              data-testid={`button-create-listing-${index}`}
                            >
                              <Plus className="w-4 h-4 mr-1" /> Create
                            </Button>
                          ) : listing.listingUrl ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                              onClick={() => window.open(listing.listingUrl!, '_blank')}
                              data-testid={`button-view-free-listing-${index}`}
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-red-500/30 text-red-400 hover:bg-red-500/20"
                              onClick={() => deleteFreeListingMutation.mutate(listing.id)}
                              data-testid={`button-delete-listing-${index}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI ENGINE TAB */}
          <TabsContent value="ai" className="space-y-6" data-testid="ai-tab-content">
            {/* FREE Content Generation - No Charges! */}
            <Card className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 border-2 border-green-500/50 mb-6" data-testid="card-free-generation">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-green-400" />
                  <span className="text-2xl">FREE Auto-Content Generation</span>
                  <Badge className="bg-green-500 text-white ml-2">NO CHARGES</Badge>
                </CardTitle>
                <p className="text-green-300/80 mt-2">Generate unlimited content using our built-in templates - completely free!</p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Button
                    type="button"
                    className="bg-green-500 hover:bg-green-600 text-white h-auto py-4 flex flex-col"
                    onClick={() => freeGenerateBlogMutation.mutate()}
                    disabled={freeGenerateBlogMutation.isPending}
                    data-testid="button-free-generate-blog"
                  >
                    <FileText className="w-6 h-6 mb-2" />
                    <span className="font-semibold">{freeGenerateBlogMutation.isPending ? "Generating..." : "Generate Blog"}</span>
                    <span className="text-xs opacity-80">FREE - Template Based</span>
                  </Button>
                  
                  <Button
                    type="button"
                    className="bg-green-500 hover:bg-green-600 text-white h-auto py-4 flex flex-col"
                    onClick={() => freeGenerateSocialMutation.mutate()}
                    disabled={freeGenerateSocialMutation.isPending}
                    data-testid="button-free-generate-social"
                  >
                    <Share2 className="w-6 h-6 mb-2" />
                    <span className="font-semibold">{freeGenerateSocialMutation.isPending ? "Generating..." : "Generate Social"}</span>
                    <span className="text-xs opacity-80">FREE - Template Based</span>
                  </Button>
                  
                  <Button
                    type="button"
                    className="bg-green-500 hover:bg-green-600 text-white h-auto py-4 flex flex-col"
                    onClick={() => freeGenerateAdsMutation.mutate()}
                    disabled={freeGenerateAdsMutation.isPending}
                    data-testid="button-free-generate-ads"
                  >
                    <Megaphone className="w-6 h-6 mb-2" />
                    <span className="font-semibold">{freeGenerateAdsMutation.isPending ? "Generating..." : "Generate Ads"}</span>
                    <span className="text-xs opacity-80">FREE - Template Based</span>
                  </Button>
                  
                  <Button
                    type="button"
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white h-auto py-4 flex flex-col"
                    onClick={() => freeGenerateAllMutation.mutate()}
                    disabled={freeGenerateAllMutation.isPending}
                    data-testid="button-free-generate-all"
                  >
                    <Sparkles className="w-6 h-6 mb-2" />
                    <span className="font-semibold">{freeGenerateAllMutation.isPending ? "Generating..." : "Generate All"}</span>
                    <span className="text-xs opacity-80">Blog + Social + Ads</span>
                  </Button>
                </div>
                
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-medium">Auto-Optimize Content</h4>
                      <p className="text-green-300/60 text-sm">Rule-based optimization - no AI charges</p>
                    </div>
                    <Button
                      type="button"
                      className="bg-green-500 text-white hover:bg-green-600"
                      onClick={() => freeOptimizeMutation.mutate()}
                      disabled={freeOptimizeMutation.isPending}
                      data-testid="button-free-optimize"
                    >
                      {freeOptimizeMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                      {freeOptimizeMutation.isPending ? "Optimizing..." : "Optimize FREE"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Separator */}
            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="bg-zinc-900 px-4 text-white/40 text-sm">PAID AI FEATURES (Charges Apply)</span>
              </div>
            </div>

            {/* AI Campaign Generator Hero Card - PAID */}
            <Card className="bg-gradient-to-r from-amber-600/20 to-red-600/20 border-2 border-amber-500/50" data-testid="card-ai-campaign-generator">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center">
                      <Brain className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h2 className="text-2xl font-bold text-white">AI-Powered Content Generation</h2>
                        <Badge className="bg-amber-500 text-black">PAID - Uses OpenAI API</Badge>
                      </div>
                      <p className="text-white/60">Generate blogs, ads, social posts, and images from any website URL</p>
                      <p className="text-amber-400 text-xs mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Charges apply for each generation request
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    className="bg-gradient-to-r from-amber-500 to-red-500 text-white hover:from-amber-600 hover:to-red-600"
                    onClick={() => setShowGenerateCampaign(true)}
                    data-testid="button-open-generate-campaign"
                  >
                    <Wand2 className="w-4 h-4 mr-2" />
                    Generate Full Campaign
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* AI Overview Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Card className="bg-purple-500/10 border-purple-500/20" data-testid="card-ai-variants-count">
                <CardContent className="p-4 flex items-center gap-3">
                  <Layers className="w-8 h-8 text-purple-400" />
                  <div>
                    <div className="text-2xl font-bold text-purple-400" data-testid="text-ai-variants-count">{aiContentVariants.length}</div>
                    <div className="text-sm text-purple-400/60">Content Variants</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-blue-500/10 border-blue-500/20" data-testid="card-ai-runs-count">
                <CardContent className="p-4 flex items-center gap-3">
                  <Cpu className="w-8 h-8 text-blue-400" />
                  <div>
                    <div className="text-2xl font-bold text-blue-400" data-testid="text-ai-runs-count">{aiOptimizationRuns.length}</div>
                    <div className="text-sm text-blue-400/60">Optimization Runs</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-green-500/10 border-green-500/20" data-testid="card-ai-sectors-count">
                <CardContent className="p-4 flex items-center gap-3">
                  <Target className="w-8 h-8 text-green-400" />
                  <div>
                    <div className="text-2xl font-bold text-green-400" data-testid="text-ai-sectors-count">{sectorProfiles.length}</div>
                    <div className="text-sm text-green-400/60">Sector Profiles</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-pink-500/10 border-pink-500/20" data-testid="card-ai-images-count">
                <CardContent className="p-4 flex items-center gap-3">
                  <ImageIcon className="w-8 h-8 text-pink-400" />
                  <div>
                    <div className="text-2xl font-bold text-pink-400" data-testid="text-ai-images-count">{aiImages.length}</div>
                    <div className="text-sm text-pink-400/60">Generated Images</div>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-amber-500/10 border-amber-500/20" data-testid="card-ai-budget">
                <CardContent className="p-4 flex items-center gap-3">
                  <DollarSign className="w-8 h-8 text-amber-400" />
                  <div>
                    <div className="text-2xl font-bold text-amber-400" data-testid="text-ai-budget">£{aiBudgetSettings?.spentThisMonth || "0.00"}</div>
                    <div className="text-sm text-amber-400/60">Monthly Spend</div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sector Profiles Section */}
              <Card className="bg-white/5 border-white/10" data-testid="card-sector-profiles">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Target className="w-5 h-5 text-green-400" />
                    Sector Profiles
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sectorProfiles.length === 0 ? (
                    <div className="text-center py-8">
                      <Target className="w-12 h-12 text-white/20 mx-auto mb-4" />
                      <p className="text-white/60">No sector profiles yet</p>
                      <p className="text-white/40 text-sm">Generate a campaign to analyze your website sectors</p>
                    </div>
                  ) : (
                    sectorProfiles.map((sector, index) => (
                      <div key={sector.id || index} className="bg-white/5 rounded-lg p-4 space-y-3" data-testid={`sector-profile-${index}`}>
                        <div className="flex items-center justify-between">
                          <h4 className="text-white font-medium">{sector.sectorName}</h4>
                          <Badge className="bg-green-500/20 text-green-400">Active</Badge>
                        </div>
                        {sector.primaryKeywords && sector.primaryKeywords.length > 0 && (
                          <div>
                            <span className="text-white/40 text-xs">Keywords:</span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {sector.primaryKeywords.slice(0, 5).map((kw, i) => (
                                <Badge key={i} variant="outline" className="text-xs border-white/20 text-white/60">{kw}</Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        {sector.targetAudience && (
                          <div>
                            <span className="text-white/40 text-xs">Target Audience:</span>
                            <p className="text-white/80 text-sm mt-1">{sector.targetAudience}</p>
                          </div>
                        )}
                        {sector.painPoints && sector.painPoints.length > 0 && (
                          <div>
                            <span className="text-white/40 text-xs">Pain Points:</span>
                            <ul className="text-white/60 text-sm mt-1 list-disc list-inside">
                              {sector.painPoints.slice(0, 3).map((pp, i) => (
                                <li key={i}>{pp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {sector.uniqueSellingPoints && sector.uniqueSellingPoints.length > 0 && (
                          <div>
                            <span className="text-white/40 text-xs">USPs:</span>
                            <ul className="text-white/60 text-sm mt-1 list-disc list-inside">
                              {sector.uniqueSellingPoints.slice(0, 3).map((usp, i) => (
                                <li key={i}>{usp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Self-Optimization Controls */}
              <Card className="bg-white/5 border-white/10" data-testid="card-optimization-controls">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" />
                    Self-Optimization Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/30 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-white font-medium">Run AI Optimization</h4>
                        <p className="text-white/60 text-sm">Analyze and improve content performance</p>
                        <p className="text-amber-400 text-xs mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Chargeable: ~$0.05-$0.20 per run
                        </p>
                      </div>
                      {confirmOptimizeStep === 0 ? (
                        <Button type="button" className="bg-amber-500 text-black hover:bg-amber-600" onClick={() => setConfirmOptimizeStep(1)} disabled={runOptimizationMutation.isPending} data-testid="button-run-optimization">
                          <Zap className="w-4 h-4 mr-2" />
                          Run Now (Chargeable)
                        </Button>
                      ) : confirmOptimizeStep === 1 ? (
                        <div className="flex gap-2">
                          <Button type="button" variant="outline" className="border-white/20 text-white/60" onClick={() => setConfirmOptimizeStep(0)}>Cancel</Button>
                          <Button type="button" className="bg-amber-500 text-black hover:bg-amber-600" onClick={() => setConfirmOptimizeStep(2)}>
                            Yes, I Understand
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button type="button" variant="outline" className="border-white/20 text-white/60" onClick={() => setConfirmOptimizeStep(0)}>Cancel</Button>
                          <Button type="button" className="bg-red-500 text-white hover:bg-red-600" onClick={() => { runOptimizationMutation.mutate("performance_analysis"); setConfirmOptimizeStep(0); }} disabled={runOptimizationMutation.isPending}>
                            {runOptimizationMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
                            {runOptimizationMutation.isPending ? "Running..." : "CONFIRM & RUN"}
                          </Button>
                        </div>
                      )}
                    </div>
                    {confirmOptimizeStep > 0 && (
                      <div className={`rounded-lg p-3 mb-3 ${confirmOptimizeStep === 2 ? 'bg-red-500/20 border-2 border-red-500' : 'bg-amber-500/10 border border-amber-500/30'}`}>
                        <p className={`text-sm font-medium ${confirmOptimizeStep === 2 ? 'text-red-400' : 'text-amber-400'}`}>
                          {confirmOptimizeStep === 1 ? "⚠️ First Confirmation: This will charge your OpenAI account" : "🚨 FINAL CONFIRMATION: Your OpenAI account WILL be charged"}
                        </p>
                      </div>
                    )}
                    {aiOptimizationRuns.length > 0 && (
                      <p className="text-white/40 text-xs">
                        Last run: {aiOptimizationRuns[0]?.startedAt ? format(new Date(aiOptimizationRuns[0].startedAt), "dd/MM/yyyy HH:mm") : "Never"}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white text-sm font-medium">Auto-Generate Blogs</h4>
                        <p className="text-white/40 text-xs">Automatically create SEO blog posts</p>
                      </div>
                      <Switch
                        checked={aiBudgetSettings?.autoGenerateBlogs ?? true}
                        disabled
                        data-testid="switch-auto-blogs"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white text-sm font-medium">Auto-Generate Ads</h4>
                        <p className="text-white/40 text-xs">Create ad copy automatically</p>
                      </div>
                      <Switch
                        checked={aiBudgetSettings?.autoGenerateAds ?? true}
                        disabled
                        data-testid="switch-auto-ads"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white text-sm font-medium">Auto-Generate Social</h4>
                        <p className="text-white/40 text-xs">Create social media posts</p>
                      </div>
                      <Switch
                        checked={aiBudgetSettings?.autoGenerateSocial ?? true}
                        disabled
                        data-testid="switch-auto-social"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-white text-sm font-medium">Auto-Optimize</h4>
                        <p className="text-white/40 text-xs">Self-improve based on performance</p>
                      </div>
                      <Switch
                        checked={aiBudgetSettings?.autoOptimize ?? true}
                        disabled
                        data-testid="switch-auto-optimize"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60 text-sm">Optimization Frequency</span>
                      <Badge className="bg-blue-500/20 text-blue-400">{aiBudgetSettings?.optimizationFrequency || "daily"}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Content Variants Section */}
            <Card className="bg-white/5 border-white/10" data-testid="card-content-variants">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-400" />
                  Content Variants
                </CardTitle>
              </CardHeader>
              <CardContent>
                {aiContentVariants.length === 0 ? (
                  <div className="text-center py-8">
                    <Layers className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/60">No content variants yet</p>
                    <p className="text-white/40 text-sm">Generate a campaign to create content variants</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Type</th>
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Platform</th>
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Title</th>
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">CTR</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Impressions</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Clicks</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Quality</th>
                          <th className="text-center py-3 px-4 text-white/60 font-medium">Winner</th>
                        </tr>
                      </thead>
                      <tbody>
                        {aiContentVariants.map((variant, index) => (
                          <tr key={variant.id || index} className="border-b border-white/5 hover:bg-white/5" data-testid={`variant-row-${index}`}>
                            <td className="py-3 px-4">
                              <Badge variant="outline" className="border-purple-500/30 text-purple-400">{variant.contentType}</Badge>
                            </td>
                            <td className="py-3 px-4 text-white/80">{variant.platform || "—"}</td>
                            <td className="py-3 px-4 text-white/80 max-w-xs truncate">{variant.title || variant.content?.slice(0, 50) + "..."}</td>
                            <td className="py-3 px-4">
                              <Badge className={
                                variant.status === "active" ? "bg-green-500/20 text-green-400" :
                                variant.status === "paused" ? "bg-yellow-500/20 text-yellow-400" :
                                variant.status === "retired" ? "bg-gray-500/20 text-gray-400" :
                                "bg-blue-500/20 text-blue-400"
                              }>{variant.status}</Badge>
                            </td>
                            <td className="py-3 px-4 text-right text-white/80">{(Number(variant.ctr) * 100).toFixed(2)}%</td>
                            <td className="py-3 px-4 text-right text-white/80">{variant.impressions?.toLocaleString() || 0}</td>
                            <td className="py-3 px-4 text-right text-white/80">{variant.clicks?.toLocaleString() || 0}</td>
                            <td className="py-3 px-4 text-right">
                              <span className={`font-medium ${(variant.qualityScore || 0) >= 70 ? "text-green-400" : (variant.qualityScore || 0) >= 40 ? "text-yellow-400" : "text-red-400"}`}>
                                {variant.qualityScore || 0}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center">
                              {variant.isWinner && <Badge className="bg-amber-500/20 text-amber-400">🏆 Winner</Badge>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Optimization History */}
            <Card className="bg-white/5 border-white/10" data-testid="card-optimization-history">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-400" />
                  Optimization History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {aiOptimizationRuns.length === 0 ? (
                  <div className="text-center py-8">
                    <Activity className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/60">No optimization runs yet</p>
                    <p className="text-white/40 text-sm">Run optimization to analyze content performance</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-white/10">
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Run Type</th>
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Status</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Analyzed</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Created</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Retired</th>
                          <th className="text-left py-3 px-4 text-white/60 font-medium">Improvements</th>
                          <th className="text-right py-3 px-4 text-white/60 font-medium">Started</th>
                        </tr>
                      </thead>
                      <tbody>
                        {aiOptimizationRuns.map((run, index) => (
                          <tr key={run.id || index} className="border-b border-white/5 hover:bg-white/5" data-testid={`optimization-run-${index}`}>
                            <td className="py-3 px-4">
                              <Badge variant="outline" className="border-blue-500/30 text-blue-400">{run.runType}</Badge>
                            </td>
                            <td className="py-3 px-4">
                              <Badge className={
                                run.status === "completed" ? "bg-green-500/20 text-green-400" :
                                run.status === "running" ? "bg-blue-500/20 text-blue-400" :
                                run.status === "failed" ? "bg-red-500/20 text-red-400" :
                                "bg-yellow-500/20 text-yellow-400"
                              }>{run.status}</Badge>
                            </td>
                            <td className="py-3 px-4 text-right text-white/80">{run.variantsAnalyzed || 0}</td>
                            <td className="py-3 px-4 text-right text-green-400">{run.variantsCreated || 0}</td>
                            <td className="py-3 px-4 text-right text-red-400">{run.variantsRetired || 0}</td>
                            <td className="py-3 px-4 text-white/80 max-w-xs">
                              {run.improvements && run.improvements.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {run.improvements.slice(0, 2).map((imp, i) => (
                                    <Badge key={i} variant="outline" className="text-xs border-white/20 text-white/60">{imp}</Badge>
                                  ))}
                                  {run.improvements.length > 2 && (
                                    <Badge variant="outline" className="text-xs border-white/20 text-white/60">+{run.improvements.length - 2}</Badge>
                                  )}
                                </div>
                              ) : "—"}
                            </td>
                            <td className="py-3 px-4 text-right text-white/60">
                              {run.startedAt ? format(new Date(run.startedAt), "dd/MM HH:mm") : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Image Gallery */}
            <Card className="bg-white/5 border-white/10" data-testid="card-ai-images">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-white flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-pink-400" />
                  AI Image Gallery
                </CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  className="border-pink-500/30 text-pink-400 hover:bg-pink-500/20"
                  onClick={() => setShowGenerateImage(true)}
                  data-testid="button-open-generate-image"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Generate Image
                </Button>
              </CardHeader>
              <CardContent>
                {aiImages.length === 0 ? (
                  <div className="text-center py-8">
                    <ImageIcon className="w-12 h-12 text-white/20 mx-auto mb-4" />
                    <p className="text-white/60">No AI-generated images yet</p>
                    <p className="text-white/40 text-sm">Generate images for your marketing campaigns</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {aiImages.map((image, index) => (
                      <div key={image.id || index} className="bg-white/5 rounded-lg overflow-hidden" data-testid={`ai-image-${index}`}>
                        <div className="aspect-square bg-white/10 relative">
                          {image.imageUrl ? (
                            <img src={image.imageUrl} alt={image.prompt} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <ImageIcon className="w-8 h-8 text-white/20" />
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="text-white/80 text-sm truncate">{image.prompt}</p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="outline" className="text-xs border-white/20 text-white/60">{image.purpose || "general"}</Badge>
                            <span className="text-white/40 text-xs">{image.usageCount || 0} uses</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Budget Settings */}
            <Card className="bg-white/5 border-white/10" data-testid="card-budget-settings">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-amber-400" />
                  Budget Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-xs mb-1">Monthly Budget</p>
                    <p className="text-2xl font-bold text-white">£{aiBudgetSettings?.monthlyBudget || "100.00"}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-xs mb-1">Daily Limit</p>
                    <p className="text-2xl font-bold text-white">£{aiBudgetSettings?.dailyLimit || "10.00"}</p>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 text-center">
                    <p className="text-amber-400/60 text-xs mb-1">Spent This Month</p>
                    <p className="text-2xl font-bold text-amber-400">£{aiBudgetSettings?.spentThisMonth || "0.00"}</p>
                  </div>
                  <div className="bg-white/5 rounded-lg p-4 text-center">
                    <p className="text-white/40 text-xs mb-1">Spent Today</p>
                    <p className="text-2xl font-bold text-white">£{aiBudgetSettings?.spentToday || "0.00"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Generate Campaign Dialog - Double Confirmation */}
        <Dialog open={showGenerateCampaign} onOpenChange={(open) => {
          setShowGenerateCampaign(open);
          if (!open) setConfirmCampaignStep(0);
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-400" />
                Generate AI Campaign
                {confirmCampaignStep > 0 && (
                  <Badge variant="outline" className="bg-red-500/20 text-red-400 border-red-500/30 ml-2">
                    CHARGEABLE
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              {confirmCampaignStep === 0 && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-white/60">Website URL *</label>
                    <Input
                      value={generateCampaignUrl}
                      onChange={(e) => setGenerateCampaignUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="bg-white/5 border-white/10"
                      data-testid="input-campaign-url"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm text-white/60">Content Types</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={aiGenerateBlogs} onChange={(e) => setAiGenerateBlogs(e.target.checked)} className="rounded" data-testid="checkbox-generate-blogs" />
                        <span className="text-white/80 text-sm">Generate Blogs (~$0.05)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={aiGenerateAds} onChange={(e) => setAiGenerateAds(e.target.checked)} className="rounded" data-testid="checkbox-generate-ads" />
                        <span className="text-white/80 text-sm">Generate Ads (~$0.10)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={aiGenerateSocial} onChange={(e) => setAiGenerateSocial(e.target.checked)} className="rounded" data-testid="checkbox-generate-social" />
                        <span className="text-white/80 text-sm">Generate Social (~$0.04)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input type="checkbox" checked={aiGenerateImages} onChange={(e) => setAiGenerateImages(e.target.checked)} className="rounded" data-testid="checkbox-generate-images" />
                        <span className="text-white/80 text-sm">Generate Images (~$0.24)</span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                    <p className="text-amber-400 text-sm flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      This action will charge your OpenAI account approximately $0.05-$0.50
                    </p>
                  </div>
                </>
              )}
              {confirmCampaignStep === 1 && (
                <div className="space-y-4">
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                    <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
                    <h3 className="text-lg font-semibold text-red-400 mb-2">First Confirmation</h3>
                    <p className="text-white/80">This will charge your OpenAI account.</p>
                    <p className="text-white/60 text-sm mt-2">Estimated cost: ~$0.05-$0.50</p>
                  </div>
                </div>
              )}
              {confirmCampaignStep === 2 && (
                <div className="space-y-4">
                  <div className="bg-red-500/20 border-2 border-red-500 rounded-lg p-4 text-center">
                    <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-2" />
                    <h3 className="text-xl font-bold text-red-500 mb-2">FINAL CONFIRMATION</h3>
                    <p className="text-white font-medium">Are you absolutely sure you want to proceed?</p>
                    <p className="text-red-400 text-sm mt-2">Your OpenAI account WILL be charged.</p>
                  </div>
                </div>
              )}
              <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="outline" className="border-white/20 text-white/60" onClick={() => { setShowGenerateCampaign(false); setConfirmCampaignStep(0); setGenerateCampaignUrl(""); }} data-testid="button-cancel-campaign">
                  Cancel
                </Button>
                {confirmCampaignStep < 2 ? (
                  <Button type="button" className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => setConfirmCampaignStep(s => s + 1)} disabled={!generateCampaignUrl} data-testid="button-next-campaign">
                    {confirmCampaignStep === 0 ? "Continue (Review Costs)" : "Yes, I Understand"}
                  </Button>
                ) : (
                  <Button type="button" className="bg-red-500 hover:bg-red-600 text-white" onClick={() => {
                    generateCampaignMutation.mutate({ url: generateCampaignUrl, generateBlogs: aiGenerateBlogs, generateAds: aiGenerateAds, generateSocial: aiGenerateSocial, generateImages: aiGenerateImages });
                    setConfirmCampaignStep(0);
                  }} disabled={generateCampaignMutation.isPending} data-testid="button-generate-campaign">
                    {generateCampaignMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
                    {generateCampaignMutation.isPending ? "Generating..." : "CONFIRM & GENERATE"}
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Generate Image Dialog - Double Confirmation */}
        <Dialog open={showGenerateImage} onOpenChange={(open) => {
          setShowGenerateImage(open);
          if (!open) setConfirmImageStep(0);
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-pink-400" />
                Generate AI Image
                {confirmImageStep > 0 && (
                  <Badge variant="outline" className="bg-red-500/20 text-red-400 border-red-500/30 ml-2">
                    CHARGEABLE (~$0.08)
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              {confirmImageStep === 0 && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm text-white/60">Image Prompt *</label>
                    <Textarea value={newImagePrompt} onChange={(e) => setNewImagePrompt(e.target.value)} placeholder="Describe the image you want to generate..." className="bg-white/5 border-white/10 min-h-[100px]" data-testid="input-image-prompt" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-white/60">Purpose</label>
                    <Select value={newImagePurpose} onValueChange={setNewImagePurpose}>
                      <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-image-purpose">
                        <SelectValue placeholder="Select purpose" />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        <SelectItem value="ad">Advertisement</SelectItem>
                        <SelectItem value="blog_header">Blog Header</SelectItem>
                        <SelectItem value="social_post">Social Post</SelectItem>
                        <SelectItem value="logo">Logo</SelectItem>
                        <SelectItem value="general">General</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                    <p className="text-amber-400 text-sm flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      This will charge your OpenAI account approximately $0.04-$0.08 per image
                    </p>
                  </div>
                </>
              )}
              {confirmImageStep === 1 && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
                  <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
                  <h3 className="text-lg font-semibold text-red-400 mb-2">First Confirmation</h3>
                  <p className="text-white/80">This will charge your OpenAI account ~$0.08</p>
                </div>
              )}
              {confirmImageStep === 2 && (
                <div className="bg-red-500/20 border-2 border-red-500 rounded-lg p-4 text-center">
                  <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-2" />
                  <h3 className="text-xl font-bold text-red-500 mb-2">FINAL CONFIRMATION</h3>
                  <p className="text-white font-medium">Are you absolutely sure?</p>
                  <p className="text-red-400 text-sm mt-2">Your OpenAI account WILL be charged.</p>
                </div>
              )}
              <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="outline" className="border-white/20 text-white/60" onClick={() => { setShowGenerateImage(false); setConfirmImageStep(0); setNewImagePrompt(""); }} data-testid="button-cancel-image">
                  Cancel
                </Button>
                {confirmImageStep < 2 ? (
                  <Button type="button" className="bg-amber-500 hover:bg-amber-600 text-black" onClick={() => setConfirmImageStep(s => s + 1)} disabled={!newImagePrompt} data-testid="button-next-image">
                    {confirmImageStep === 0 ? "Continue (Review Costs)" : "Yes, I Understand"}
                  </Button>
                ) : (
                  <Button type="button" className="bg-red-500 hover:bg-red-600 text-white" onClick={() => {
                    generateImageMutation.mutate({ prompt: newImagePrompt, purpose: newImagePurpose });
                    setConfirmImageStep(0);
                  }} disabled={generateImageMutation.isPending} data-testid="button-generate-image">
                    {generateImageMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-2" />}
                    {generateImageMutation.isPending ? "Generating..." : "CONFIRM & GENERATE"}
                  </Button>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Create Booking Modal */}
        <Dialog open={showCreateBooking} onOpenChange={setShowCreateBooking}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <Plus className="w-5 h-5 text-primary" />
                <span className="text-primary">CREATE NEW BOOKING</span>
              </DialogTitle>
            </DialogHeader>

            <Form {...jobEditForm}>
              <form onSubmit={jobEditForm.handleSubmit(async (data) => {
                const booking = await createBookingMutation.mutateAsync(data);
                if (booking) {
                  setEditingJob(booking);
                }
              })} className="space-y-4">
                
                {/* Customer Info Section */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <h3 className="text-green-400 font-medium mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Customer Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <FormField control={jobEditForm.control} name="customerName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Name *</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Customer name" data-testid="input-new-customer-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="customerPhone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Phone *</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="+44 7xxx xxx xxx" data-testid="input-new-customer-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="customerEmail" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Email *</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="email@example.com" data-testid="input-new-customer-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Journey Details */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <h3 className="text-yellow-400 font-medium mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Journey Details
                  </h3>
                  <div className="space-y-3">
                    <FormField control={jobEditForm.control} name="pickupAddress" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-green-400">Pickup Address *</FormLabel>
                        <FormControl>
                          <AddressAutocomplete
                            value={field.value || ""}
                            onChange={field.onChange}
                            placeholder="e.g., Heathrow Airport Terminal 5 or postcode"
                            icon={<MapPin className="w-4 h-4 text-green-400" />}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="dropoffAddress" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-red-400">Dropoff Address *</FormLabel>
                        <FormControl>
                          <AddressAutocomplete
                            value={field.value || ""}
                            onChange={field.onChange}
                            placeholder="e.g., 10 Downing Street or postcode"
                            icon={<MapPin className="w-4 h-4 text-red-400" />}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <FormField control={jobEditForm.control} name="pickupDate" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/60">Pickup Date & Time *</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-new-pickup-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={jobEditForm.control} name="flightNumber" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/60">Flight Number</FormLabel>
                          <FormControl>
                            <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="e.g., BA123" data-testid="input-new-flight" />
                          </FormControl>
                        </FormItem>
                      )} />
                    </div>
                  </div>
                </div>

                {/* Vehicle & Passengers */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-400 font-medium mb-3 flex items-center gap-2">
                    <Car className="w-4 h-4" /> Vehicle & Passengers
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <FormField control={jobEditForm.control} name="vehicleType" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Vehicle Type *</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-new-vehicle-type">
                            <SelectValue placeholder="Select vehicle" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            <SelectItem value="saloon">Saloon (1-4 pax)</SelectItem>
                            <SelectItem value="estate">Estate (1-4 pax, extra luggage)</SelectItem>
                            <SelectItem value="mpv">MPV (1-6 pax)</SelectItem>
                            <SelectItem value="executive">Executive (1-3 pax)</SelectItem>
                            <SelectItem value="minibus">Minibus (7+ pax)</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="passengers" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Passengers *</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="1" className="bg-white/5 border-white/10 text-white" data-testid="input-new-passengers" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="luggage" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Luggage</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" className="bg-white/5 border-white/10 text-white" data-testid="input-new-luggage" />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Pricing */}
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <h3 className="text-purple-400 font-medium mb-3 flex items-center gap-2">
                    <PoundSterling className="w-4 h-4" /> Pricing
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <FormField control={jobEditForm.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Price (£) *</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-new-price" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="parkingFee" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Parking</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-new-parking" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="waitCharge" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Wait Charge</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-new-wait-charge" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="extras" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Extras</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-new-extras" />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                  <div className="mt-3 text-right">
                    <span className="text-lg font-bold text-primary">
                      Total: £{(
                        parseFloat(jobEditForm.watch("price") || "0") +
                        parseFloat(jobEditForm.watch("parkingFee") || "0") +
                        parseFloat(jobEditForm.watch("waitCharge") || "0") +
                        parseFloat(jobEditForm.watch("extras") || "0")
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Notes */}
                <FormField control={jobEditForm.control} name="notes" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-white/60">Notes</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Any special requirements..." data-testid="input-new-notes" />
                    </FormControl>
                  </FormItem>
                )} />

                {/* Payment Method Selection */}
                <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-4">
                  <h3 className="text-gray-400 font-medium mb-3">Payment Method</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant="outline"
                      className={`border-white/20 text-white/80 h-16 ${jobEditForm.watch("paymentStatus") === "cash" ? "bg-green-500/20 border-green-500" : ""}`}
                      onClick={() => jobEditForm.setValue("paymentStatus", "cash")}
                      data-testid="button-payment-cash"
                    >
                      <div className="text-center">
                        <div className="font-bold">💵 Cash</div>
                        <div className="text-xs text-white/60">Pay driver directly</div>
                      </div>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className={`border-white/20 text-white/80 h-16 ${jobEditForm.watch("paymentStatus") === "pending" ? "bg-blue-500/20 border-blue-500" : ""}`}
                      onClick={() => jobEditForm.setValue("paymentStatus", "pending")}
                      data-testid="button-payment-card"
                    >
                      <div className="text-center">
                        <div className="font-bold">💳 Card</div>
                        <div className="text-xs text-white/60">Send payment link</div>
                      </div>
                    </Button>
                  </div>
                </div>

                {/* Generated Payment Link Display */}
                {generatedPaymentLink && (
                  <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                    <h3 className="text-green-400 font-medium mb-2">Payment Link Generated</h3>
                    <div className="flex gap-2">
                      <Input 
                        value={generatedPaymentLink} 
                        readOnly 
                        className="bg-white/5 border-white/10 text-white flex-1" 
                        data-testid="input-payment-link"
                      />
                      <Button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedPaymentLink);
                          toast({ title: "Copied!", description: "Payment link copied to clipboard" });
                        }}
                        data-testid="button-copy-payment-link"
                      >
                        Copy
                      </Button>
                    </div>
                    <p className="text-white/60 text-sm mt-2">Send this link to the customer to collect payment via Stripe.</p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="border-white/20 text-white/60"
                    onClick={() => {
                      setShowCreateBooking(false);
                      setGeneratedPaymentLink(null);
                    }}
                    data-testid="button-cancel-create-booking"
                  >
                    Cancel
                  </Button>
                  <div className="flex-1" />
                  {editingJob && jobEditForm.watch("paymentStatus") !== "cash" && (
                    <Button 
                      type="button" 
                      variant="outline"
                      className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20"
                      onClick={() => {
                        const totalPrice = parseFloat(jobEditForm.getValues("price") || "0") +
                          parseFloat(jobEditForm.getValues("parkingFee") || "0") +
                          parseFloat(jobEditForm.getValues("waitCharge") || "0") +
                          parseFloat(jobEditForm.getValues("extras") || "0");
                        
                        createPaymentLinkMutation.mutate({
                          bookingId: editingJob.id,
                          amount: totalPrice,
                          customerEmail: jobEditForm.getValues("customerEmail"),
                          customerName: jobEditForm.getValues("customerName"),
                          description: `Transfer: ${jobEditForm.getValues("pickupAddress")} to ${jobEditForm.getValues("dropoffAddress")}`,
                        });
                      }}
                      disabled={createPaymentLinkMutation.isPending}
                      data-testid="button-generate-payment-link"
                    >
                      <Mail className="w-4 h-4 mr-1" /> 
                      {createPaymentLinkMutation.isPending ? "Generating..." : "Generate Payment Link"}
                    </Button>
                  )}
                  <Button 
                    type="submit" 
                    className="bg-green-600 text-white hover:bg-green-700"
                    disabled={createBookingMutation.isPending}
                    data-testid="button-save-new-booking"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" /> 
                    {createBookingMutation.isPending ? "Creating..." : "Create Booking"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Job Edit Modal */}
        <Dialog open={showJobEdit} onOpenChange={setShowJobEdit}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <span className="text-primary">JOB REFERENCE</span>
                <span className="font-mono bg-primary/20 px-3 py-1 rounded text-primary font-bold">
                  {editingJob?.bookingRef}
                </span>
                <Badge className={statusColors[jobEditForm.watch("status") || "pending"]}>
                  {jobEditForm.watch("status")}
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <Form {...jobEditForm}>
              <form onSubmit={jobEditForm.handleSubmit((data) => {
                if (editingJob) {
                  updateBookingMutation.mutate({ id: editingJob.id, data });
                }
              })} className="space-y-4">
                
                {/* Customer Info Section */}
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                  <h3 className="text-green-400 font-medium mb-3 flex items-center gap-2">
                    <Users className="w-4 h-4" /> Customer Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <FormField control={jobEditForm.control} name="customerName" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Name</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-job-customer-name" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="customerPhone" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Phone</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-job-customer-phone" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="customerEmail" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Email</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-job-customer-email" />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Date/Time Section */}
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
                  <h3 className="text-blue-400 font-medium mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" /> Date & Time
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <FormField control={jobEditForm.control} name="pickupDate" render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input type="datetime-local" {...field} className="bg-white/5 border-white/10 text-white" data-testid="input-job-pickup-date" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="flex gap-1">
                      {[-1, +1, -5, +5, +15, +60].map(mins => (
                        <Button
                          key={mins}
                          type="button"
                          size="sm"
                          variant="outline"
                          className={`border-white/20 text-white/80 ${mins < 0 ? 'bg-red-500/10' : 'bg-green-500/10'}`}
                          onClick={() => {
                            const current = jobEditForm.getValues("pickupDate");
                            if (current) {
                              const date = new Date(current);
                              date.setMinutes(date.getMinutes() + mins);
                              jobEditForm.setValue("pickupDate", format(date, "yyyy-MM-dd'T'HH:mm"));
                            }
                          }}
                          data-testid={`button-adjust-time-${mins}`}
                        >
                          {mins > 0 ? `+${mins}` : mins}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Address Section */}
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                  <h3 className="text-yellow-400 font-medium mb-3 flex items-center gap-2">
                    <MapPin className="w-4 h-4" /> Addresses
                  </h3>
                  <div className="space-y-3">
                    <FormField control={jobEditForm.control} name="pickupAddress" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-green-400">Pickup</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-green-500/30 text-white" data-testid="input-job-pickup-address" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="viaAddress" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-blue-400">VIA (optional)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Add via stop..." className="bg-white/5 border-blue-500/30 text-white" data-testid="input-job-via-address" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="dropoffAddress" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-red-400">Dropoff</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-white/5 border-red-500/30 text-white" data-testid="input-job-dropoff-address" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="flex gap-3">
                      <FormField control={jobEditForm.control} name="flightNumber" render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormLabel className="text-white/60">Flight No.</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g. BA123" className="bg-white/5 border-white/10 text-white" data-testid="input-job-flight" />
                          </FormControl>
                        </FormItem>
                      )} />
                      <FormField control={jobEditForm.control} name="waitAndReturn" render={({ field }) => (
                        <FormItem className="flex items-end gap-2">
                          <FormLabel className="text-white/60">Wait & Return</FormLabel>
                          <FormControl>
                            <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-wait-return" />
                          </FormControl>
                        </FormItem>
                      )} />
                    </div>
                  </div>
                </div>

                {/* Pricing Section */}
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <h3 className="text-purple-400 font-medium mb-3 flex items-center gap-2">
                    <PoundSterling className="w-4 h-4" /> Pricing
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    <FormField control={jobEditForm.control} name="price" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Price</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-job-price" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="parkingFee" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Parking</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-job-parking" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="waitCharge" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Wait Charge</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-job-wait-charge" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="extras" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Extras</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" step="0.01" className="bg-white/5 border-white/10 text-white" data-testid="input-job-extras" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="flex items-end">
                      <div className="bg-primary/20 text-primary font-bold px-4 py-2 rounded text-center w-full" data-testid="text-job-total">
                        Total: £{(
                          parseFloat(jobEditForm.watch("price") || "0") +
                          parseFloat(jobEditForm.watch("parkingFee") || "0") +
                          parseFloat(jobEditForm.watch("waitCharge") || "0") +
                          parseFloat(jobEditForm.watch("extras") || "0")
                        ).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Vehicle & Driver Section */}
                <div className="bg-gray-500/10 border border-gray-500/30 rounded-lg p-4">
                  <h3 className="text-gray-400 font-medium mb-3 flex items-center gap-2">
                    <Car className="w-4 h-4" /> Vehicle & Driver
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <FormField control={jobEditForm.control} name="vehicleType" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Vehicle Type</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-job-vehicle-type">
                            <SelectValue placeholder="Select vehicle" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            <SelectItem value="saloon">Saloon</SelectItem>
                            <SelectItem value="estate">Estate</SelectItem>
                            <SelectItem value="mpv">MPV</SelectItem>
                            <SelectItem value="executive">Executive</SelectItem>
                            <SelectItem value="minibus">Minibus</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="driverId" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Assign Driver</FormLabel>
                        <Select value={field.value || ""} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-job-driver">
                            <SelectValue placeholder="Select driver" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            <SelectItem value="">Unassigned</SelectItem>
                            {drivers.filter(d => d.status === 'available' || d.id === editingJob?.driverId).map(driver => (
                              <SelectItem key={driver.id} value={driver.id}>
                                {driver.name} ({driver.vehiclePlate})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="status" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Status</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="bg-white/5 border-white/10 text-white" data-testid="select-job-status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent className="bg-zinc-900 border-zinc-800">
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="assigned">Assigned</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    <FormField control={jobEditForm.control} name="passengers" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Passengers</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="1" className="bg-white/5 border-white/10 text-white" data-testid="input-job-passengers" />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField control={jobEditForm.control} name="luggage" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-white/60">Luggage</FormLabel>
                        <FormControl>
                          <Input {...field} type="number" min="0" className="bg-white/5 border-white/10 text-white" data-testid="input-job-luggage" />
                        </FormControl>
                      </FormItem>
                    )} />
                  </div>
                </div>

                {/* Notes Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <FormField control={jobEditForm.control} name="notes" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/60">Customer Notes</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Customer notes..." data-testid="input-job-notes" />
                      </FormControl>
                    </FormItem>
                  )} />
                  <FormField control={jobEditForm.control} name="jobComments" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white/60">Job Comments</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-white/5 border-white/10 text-white" placeholder="Internal comments..." data-testid="input-job-comments" />
                      </FormControl>
                    </FormItem>
                  )} />
                </div>

                {/* Driver Selection Visual */}
                <div className="bg-white/5 border border-white/10 rounded-lg p-4">
                  <h3 className="text-white/60 font-medium mb-3">Available Drivers</h3>
                  <div className="flex flex-wrap gap-2">
                    {drivers.filter(d => d.status === 'available').map(driver => (
                      <Button
                        key={driver.id}
                        type="button"
                        variant={jobEditForm.watch("driverId") === driver.id ? "default" : "outline"}
                        className={jobEditForm.watch("driverId") === driver.id ? "bg-primary text-black" : "border-white/20 text-white/80"}
                        onClick={() => jobEditForm.setValue("driverId", driver.id)}
                        data-testid={`button-select-driver-${driver.id}`}
                      >
                        <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center mr-2 text-xs">
                          {driver.name.charAt(0)}
                        </div>
                        {driver.name}
                      </Button>
                    ))}
                    {drivers.filter(d => d.status === 'available').length === 0 && (
                      <p className="text-white/40 text-sm">No available drivers</p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2 pt-4 border-t border-white/10">
                  <Button type="button" variant="outline" className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20" onClick={() => toast({ title: "Coming Soon", description: "SMS integration coming soon" })} data-testid="button-send-sms">
                    <Mail className="w-4 h-4 mr-1" /> Send SMS
                  </Button>
                  <Button type="button" variant="outline" className="border-purple-500/30 text-purple-400 hover:bg-purple-500/20" onClick={() => toast({ title: "Coming Soon", description: "Email integration coming soon" })} data-testid="button-send-email">
                    <Mail className="w-4 h-4 mr-1" /> Send Email
                  </Button>
                  <Button type="button" variant="outline" className="border-white/20 text-white/60 hover:bg-white/10" onClick={() => toast({ title: "Coming Soon", description: "Print feature coming soon" })} data-testid="button-print-job">
                    <FileText className="w-4 h-4 mr-1" /> Print Job
                  </Button>
                  <Button type="button" variant="outline" className="border-white/20 text-white/60 hover:bg-white/10" onClick={() => toast({ title: "Coming Soon", description: "Receipt feature coming soon" })} data-testid="button-receipt">
                    <FileText className="w-4 h-4 mr-1" /> Receipt
                  </Button>
                  
                  <div className="flex-1" />
                  
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="border-white/20 text-white/60"
                    onClick={() => {
                      setShowJobEdit(false);
                      setEditingJob(null);
                    }}
                    data-testid="button-cancel-job-edit"
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    className="bg-green-600 text-white hover:bg-green-700"
                    disabled={updateBookingMutation.isPending}
                    data-testid="button-save-job"
                  >
                    <CheckCircle2 className="w-4 h-4 mr-1" /> 
                    {updateBookingMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button 
                    type="button" 
                    className="bg-primary text-black hover:bg-primary/90"
                    onClick={() => {
                      const data = jobEditForm.getValues();
                      if (editingJob) {
                        updateBookingMutation.mutate({ 
                          id: editingJob.id, 
                          data: { ...data, status: data.driverId ? 'assigned' : 'confirmed', dispatchedAt: new Date().toISOString() } as any
                        });
                      }
                    }}
                    disabled={updateBookingMutation.isPending}
                    data-testid="button-dispatch-save"
                  >
                    <Truck className="w-4 h-4 mr-1" /> Dispatch & Save
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Controlled Assign Driver Dialog */}
        <Dialog open={showAssignDriver} onOpenChange={(open) => {
          setShowAssignDriver(open);
          if (!open) setAssigningBooking(null);
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle>Assign Driver to {assigningBooking?.bookingRef}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-4">
              {availableDrivers.length === 0 ? (
                <p className="text-white/60 text-center py-4">No available drivers</p>
              ) : (
                availableDrivers.map((driver) => (
                  <div 
                    key={driver.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 cursor-pointer"
                    onClick={() => {
                      if (assigningBooking) {
                        assignDriverMutation.mutate({ bookingId: assigningBooking.id, driverId: driver.id });
                      }
                    }}
                    data-testid={`dialog-select-driver-${driver.id}`}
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

        {/* Delete Booking Confirmation Dialog */}
        <Dialog open={showDeleteConfirm} onOpenChange={(open) => {
          setShowDeleteConfirm(open);
          if (!open) setDeletingBooking(null);
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="text-red-400">Delete Booking</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <p className="text-white/80">
                Are you sure you want to permanently delete booking <span className="font-bold text-primary">{deletingBooking?.bookingRef}</span>?
              </p>
              <p className="text-white/60 text-sm">
                This action cannot be undone. The booking record will be permanently removed.
              </p>
              <div className="flex gap-3 justify-end">
                <Button 
                  type="button"
                  variant="outline" 
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowDeleteConfirm(false);
                    setDeletingBooking(null);
                  }}
                  data-testid="button-cancel-delete"
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  className="bg-red-600 text-white hover:bg-red-700"
                  onClick={() => {
                    if (deletingBooking) {
                      deleteBookingMutation.mutate(deletingBooking.id);
                    }
                  }}
                  disabled={deleteBookingMutation.isPending}
                  data-testid="button-confirm-delete"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  {deleteBookingMutation.isPending ? "Deleting..." : "Delete Permanently"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showHoldDialog} onOpenChange={(open) => {
          setShowHoldDialog(open);
          if (!open) {
            setHoldingBooking(null);
            setHoldReason("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="text-orange-400">Put Booking On Hold</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <p className="text-white/80">
                Booking <span className="font-bold text-primary">{holdingBooking?.bookingRef}</span> will be placed on hold.
              </p>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Reason for hold</label>
                <Input
                  value={holdReason}
                  onChange={(e) => setHoldReason(e.target.value)}
                  placeholder="Enter reason for putting this booking on hold..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-hold-reason"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button 
                  type="button"
                  variant="outline" 
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowHoldDialog(false);
                    setHoldingBooking(null);
                    setHoldReason("");
                  }}
                  data-testid="button-cancel-hold"
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  className="bg-orange-600 text-white hover:bg-orange-700"
                  onClick={() => {
                    if (holdingBooking) {
                      holdBookingMutation.mutate({ id: holdingBooking.id, holdReason });
                    }
                  }}
                  disabled={holdBookingMutation.isPending || !holdReason.trim()}
                  data-testid="button-confirm-hold"
                >
                  <PauseCircle className="w-4 h-4 mr-1" />
                  {holdBookingMutation.isPending ? "Processing..." : "Put On Hold"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={showPostponeDialog} onOpenChange={(open) => {
          setShowPostponeDialog(open);
          if (!open) {
            setPostponingBooking(null);
            setPostponeDate(undefined);
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="text-yellow-400">Postpone Booking</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <p className="text-white/80">
                Reschedule booking <span className="font-bold text-primary">{postponingBooking?.bookingRef}</span>
              </p>
              {postponingBooking && (
                <p className="text-sm text-white/60">
                  Current date: {format(new Date(postponingBooking.pickupDate), "dd/MM/yyyy HH:mm")}
                </p>
              )}
              <div className="space-y-2">
                <label className="text-sm text-white/60">New pickup date and time</label>
                <Input
                  type="datetime-local"
                  value={postponeDate ? format(postponeDate, "yyyy-MM-dd'T'HH:mm") : ""}
                  onChange={(e) => setPostponeDate(e.target.value ? new Date(e.target.value) : undefined)}
                  className="bg-white/5 border-white/10"
                  data-testid="input-postpone-date"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button 
                  type="button"
                  variant="outline" 
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowPostponeDialog(false);
                    setPostponingBooking(null);
                    setPostponeDate(undefined);
                  }}
                  data-testid="button-cancel-postpone"
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  className="bg-yellow-600 text-white hover:bg-yellow-700"
                  onClick={() => {
                    if (postponingBooking && postponeDate) {
                      postponeBookingMutation.mutate({ 
                        id: postponingBooking.id, 
                        newDate: postponeDate,
                        originalDate: new Date(postponingBooking.pickupDate)
                      });
                    }
                  }}
                  disabled={postponeBookingMutation.isPending || !postponeDate}
                  data-testid="button-confirm-postpone"
                >
                  <Calendar className="w-4 h-4 mr-1" />
                  {postponeBookingMutation.isPending ? "Processing..." : "Postpone Booking"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Blog Dialog */}
        <Dialog open={showAddBlog} onOpenChange={(open) => {
          setShowAddBlog(open);
          if (!open) {
            setNewBlogTitle("");
            setNewBlogContent("");
            setNewBlogCategory("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-400" />
                Create New Blog Post
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Title *</label>
                <Input
                  value={newBlogTitle}
                  onChange={(e) => setNewBlogTitle(e.target.value)}
                  placeholder="Enter blog post title..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-blog-title"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Category</label>
                <Select value={newBlogCategory} onValueChange={setNewBlogCategory}>
                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-blog-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="travel">Travel</SelectItem>
                    <SelectItem value="london">London</SelectItem>
                    <SelectItem value="airport">Airport</SelectItem>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="tips">Tips & Guides</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Content *</label>
                <Textarea
                  value={newBlogContent}
                  onChange={(e) => setNewBlogContent(e.target.value)}
                  placeholder="Write your blog post content..."
                  className="bg-white/5 border-white/10 min-h-[200px]"
                  data-testid="input-blog-content"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddBlog(false);
                    setNewBlogTitle("");
                    setNewBlogContent("");
                    setNewBlogCategory("");
                  }}
                  data-testid="button-cancel-blog"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-green-600 text-white hover:bg-green-700"
                  onClick={() => {
                    if (newBlogTitle && newBlogContent) {
                      createSeoBlogMutation.mutate({
                        title: newBlogTitle,
                        content: newBlogContent,
                        category: newBlogCategory,
                      });
                    }
                  }}
                  disabled={createSeoBlogMutation.isPending || !newBlogTitle || !newBlogContent}
                  data-testid="button-create-blog"
                >
                  <FileText className="w-4 h-4 mr-1" />
                  {createSeoBlogMutation.isPending ? "Creating..." : "Create Blog Post"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Ad Account Dialog */}
        <Dialog open={showAddAdAccount} onOpenChange={(open) => {
          setShowAddAdAccount(open);
          if (!open) {
            setNewAdPlatform("");
            setNewAdAccountName("");
            setNewAdAccountId("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-400" />
                Connect Ad Account
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Platform *</label>
                <Select value={newAdPlatform} onValueChange={setNewAdPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-ad-platform">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {AD_PLATFORMS.map(platform => (
                      <SelectItem key={platform} value={platform}>
                        {platform.replace('_', ' ').toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Account Name *</label>
                <Input
                  value={newAdAccountName}
                  onChange={(e) => setNewAdAccountName(e.target.value)}
                  placeholder="Enter account name..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-ad-account-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Account ID (optional)</label>
                <Input
                  value={newAdAccountId}
                  onChange={(e) => setNewAdAccountId(e.target.value)}
                  placeholder="Enter account ID..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-ad-account-id"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddAdAccount(false);
                    setNewAdPlatform("");
                    setNewAdAccountName("");
                    setNewAdAccountId("");
                  }}
                  data-testid="button-cancel-ad-account"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-purple-600 text-white hover:bg-purple-700"
                  onClick={() => {
                    if (newAdPlatform && newAdAccountName) {
                      createAdAccountMutation.mutate({
                        platform: newAdPlatform,
                        accountName: newAdAccountName,
                        accountId: newAdAccountId || undefined,
                      });
                    }
                  }}
                  disabled={createAdAccountMutation.isPending || !newAdPlatform || !newAdAccountName}
                  data-testid="button-create-ad-account"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {createAdAccountMutation.isPending ? "Connecting..." : "Connect Account"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Campaign Dialog */}
        <Dialog open={showAddCampaign} onOpenChange={(open) => {
          setShowAddCampaign(open);
          if (!open) {
            setNewCampaignName("");
            setNewCampaignType("");
            setNewCampaignBudget("");
            setNewCampaignKeywords("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-400" />
                Create New Campaign
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Campaign Name *</label>
                <Input
                  value={newCampaignName}
                  onChange={(e) => setNewCampaignName(e.target.value)}
                  placeholder="Enter campaign name..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-campaign-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Campaign Type *</label>
                <Select value={newCampaignType} onValueChange={setNewCampaignType}>
                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-campaign-type">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {CAMPAIGN_TYPES.map(type => (
                      <SelectItem key={type} value={type}>
                        {type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Budget (£) *</label>
                <Input
                  type="number"
                  step="0.01"
                  value={newCampaignBudget}
                  onChange={(e) => setNewCampaignBudget(e.target.value)}
                  placeholder="0.00"
                  className="bg-white/5 border-white/10"
                  data-testid="input-campaign-budget"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Keywords (comma separated)</label>
                <Input
                  value={newCampaignKeywords}
                  onChange={(e) => setNewCampaignKeywords(e.target.value)}
                  placeholder="airport transfer, london taxi, heathrow..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-campaign-keywords"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddCampaign(false);
                    setNewCampaignName("");
                    setNewCampaignType("");
                    setNewCampaignBudget("");
                    setNewCampaignKeywords("");
                  }}
                  data-testid="button-cancel-campaign"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  onClick={() => {
                    if (newCampaignName && newCampaignType && newCampaignBudget) {
                      createAdCampaignMutation.mutate({
                        name: newCampaignName,
                        type: newCampaignType,
                        budget: newCampaignBudget,
                        keywords: newCampaignKeywords ? newCampaignKeywords.split(',').map(k => k.trim()) : undefined,
                      });
                    }
                  }}
                  disabled={createAdCampaignMutation.isPending || !newCampaignName || !newCampaignType || !newCampaignBudget}
                  data-testid="button-create-campaign"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {createAdCampaignMutation.isPending ? "Creating..." : "Create Campaign"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Directory Submission Dialog */}
        <Dialog open={showAddDirectory} onOpenChange={(open) => {
          setShowAddDirectory(open);
          if (!open) {
            setNewDirectoryName("");
            setNewDirectoryUrl("");
            setNewDirectoryCategory("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-green-400" />
                Add Directory Submission
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Directory Name *</label>
                <Input
                  value={newDirectoryName}
                  onChange={(e) => setNewDirectoryName(e.target.value)}
                  placeholder="Enter directory name..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-directory-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Directory URL *</label>
                <Input
                  value={newDirectoryUrl}
                  onChange={(e) => setNewDirectoryUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="bg-white/5 border-white/10"
                  data-testid="input-directory-url"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Category</label>
                <Input
                  value={newDirectoryCategory}
                  onChange={(e) => setNewDirectoryCategory(e.target.value)}
                  placeholder="Business, Transport, Local..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-directory-category"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddDirectory(false);
                    setNewDirectoryName("");
                    setNewDirectoryUrl("");
                    setNewDirectoryCategory("");
                  }}
                  data-testid="button-cancel-directory"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-green-600 text-white hover:bg-green-700"
                  onClick={() => {
                    if (newDirectoryName && newDirectoryUrl) {
                      addDirectorySubmissionMutation.mutate({
                        directoryName: newDirectoryName,
                        directoryUrl: newDirectoryUrl,
                        category: newDirectoryCategory || undefined,
                      });
                    }
                  }}
                  disabled={addDirectorySubmissionMutation.isPending || !newDirectoryName || !newDirectoryUrl}
                  data-testid="button-submit-directory"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {addDirectorySubmissionMutation.isPending ? "Adding..." : "Add Directory"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Social Post Dialog */}
        <Dialog open={showAddSocialPost} onOpenChange={(open) => {
          setShowAddSocialPost(open);
          if (!open) {
            setNewSocialPlatform("");
            setNewSocialContent("");
            setNewSocialHashtags("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Share2 className="w-5 h-5 text-purple-400" />
                Create Social Post
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Platform *</label>
                <Select value={newSocialPlatform} onValueChange={setNewSocialPlatform}>
                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-social-platform">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {SOCIAL_PLATFORMS.map(platform => (
                      <SelectItem key={platform} value={platform}>
                        <span className="flex items-center gap-2">
                          {platform === 'facebook' && <Facebook className="w-4 h-4 text-blue-500" />}
                          {platform === 'twitter' && <Twitter className="w-4 h-4 text-sky-400" />}
                          {platform === 'linkedin' && <Linkedin className="w-4 h-4 text-blue-600" />}
                          {platform === 'instagram' && <Instagram className="w-4 h-4 text-pink-500" />}
                          {platform.charAt(0).toUpperCase() + platform.slice(1)}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Content *</label>
                <Textarea
                  value={newSocialContent}
                  onChange={(e) => setNewSocialContent(e.target.value)}
                  placeholder="Write your post content..."
                  className="bg-white/5 border-white/10 min-h-[100px]"
                  data-testid="input-social-content"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Hashtags (comma separated)</label>
                <Input
                  value={newSocialHashtags}
                  onChange={(e) => setNewSocialHashtags(e.target.value)}
                  placeholder="taxi, london, airport, transport..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-social-hashtags"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddSocialPost(false);
                    setNewSocialPlatform("");
                    setNewSocialContent("");
                    setNewSocialHashtags("");
                  }}
                  data-testid="button-cancel-social"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-purple-600 text-white hover:bg-purple-700"
                  onClick={() => {
                    if (newSocialPlatform && newSocialContent) {
                      addSocialPostMutation.mutate({
                        platform: newSocialPlatform,
                        content: newSocialContent,
                        hashtags: newSocialHashtags ? newSocialHashtags.split(',').map(h => h.trim()) : undefined,
                      });
                    }
                  }}
                  disabled={addSocialPostMutation.isPending || !newSocialPlatform || !newSocialContent}
                  data-testid="button-create-social"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {addSocialPostMutation.isPending ? "Creating..." : "Create Post"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Backlink Dialog */}
        <Dialog open={showAddBacklink} onOpenChange={(open) => {
          setShowAddBacklink(open);
          if (!open) {
            setNewBacklinkUrl("");
            setNewBacklinkDomain("");
            setNewBacklinkAuthority("");
            setNewBacklinkEmail("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-orange-400" />
                Add Backlink Opportunity
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Target Domain *</label>
                <Input
                  value={newBacklinkDomain}
                  onChange={(e) => setNewBacklinkDomain(e.target.value)}
                  placeholder="example.com"
                  className="bg-white/5 border-white/10"
                  data-testid="input-backlink-domain"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Target URL *</label>
                <Input
                  value={newBacklinkUrl}
                  onChange={(e) => setNewBacklinkUrl(e.target.value)}
                  placeholder="https://example.com/page"
                  className="bg-white/5 border-white/10"
                  data-testid="input-backlink-url"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Domain Authority (0-100)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={newBacklinkAuthority}
                  onChange={(e) => setNewBacklinkAuthority(e.target.value)}
                  placeholder="50"
                  className="bg-white/5 border-white/10"
                  data-testid="input-backlink-authority"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Contact Email</label>
                <Input
                  type="email"
                  value={newBacklinkEmail}
                  onChange={(e) => setNewBacklinkEmail(e.target.value)}
                  placeholder="contact@example.com"
                  className="bg-white/5 border-white/10"
                  data-testid="input-backlink-email"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddBacklink(false);
                    setNewBacklinkUrl("");
                    setNewBacklinkDomain("");
                    setNewBacklinkAuthority("");
                    setNewBacklinkEmail("");
                  }}
                  data-testid="button-cancel-backlink"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-orange-600 text-white hover:bg-orange-700"
                  onClick={() => {
                    if (newBacklinkDomain && newBacklinkUrl) {
                      addBacklinkMutation.mutate({
                        targetDomain: newBacklinkDomain,
                        targetUrl: newBacklinkUrl,
                        domainAuthority: newBacklinkAuthority ? parseInt(newBacklinkAuthority) : undefined,
                        contactEmail: newBacklinkEmail || undefined,
                      });
                    }
                  }}
                  disabled={addBacklinkMutation.isPending || !newBacklinkDomain || !newBacklinkUrl}
                  data-testid="button-add-backlink"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {addBacklinkMutation.isPending ? "Adding..." : "Add Backlink"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Add Free Listing Dialog */}
        <Dialog open={showAddFreeListing} onOpenChange={(open) => {
          setShowAddFreeListing(open);
          if (!open) {
            setNewListingSite("");
            setNewListingTitle("");
            setNewListingDescription("");
            setNewListingCategory("");
          }
        }}>
          <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-pink-400" />
                Create Free Listing
              </DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm text-white/60">Listing Site *</label>
                <Select value={newListingSite} onValueChange={setNewListingSite}>
                  <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-listing-site">
                    <SelectValue placeholder="Select site" />
                  </SelectTrigger>
                  <SelectContent className="bg-zinc-900 border-zinc-800">
                    {FREE_LISTING_SITES.map(site => (
                      <SelectItem key={site.name} value={site.name}>
                        {site.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Listing Title *</label>
                <Input
                  value={newListingTitle}
                  onChange={(e) => setNewListingTitle(e.target.value)}
                  placeholder="Enter listing title..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-listing-title"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Description</label>
                <Textarea
                  value={newListingDescription}
                  onChange={(e) => setNewListingDescription(e.target.value)}
                  placeholder="Describe your service..."
                  className="bg-white/5 border-white/10 min-h-[100px]"
                  data-testid="input-listing-description"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm text-white/60">Category</label>
                <Input
                  value={newListingCategory}
                  onChange={(e) => setNewListingCategory(e.target.value)}
                  placeholder="Transport, Services..."
                  className="bg-white/5 border-white/10"
                  data-testid="input-listing-category"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  className="border-white/20 text-white/60"
                  onClick={() => {
                    setShowAddFreeListing(false);
                    setNewListingSite("");
                    setNewListingTitle("");
                    setNewListingDescription("");
                    setNewListingCategory("");
                  }}
                  data-testid="button-cancel-listing"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  className="bg-pink-600 text-white hover:bg-pink-700"
                  onClick={() => {
                    const site = FREE_LISTING_SITES.find(s => s.name === newListingSite);
                    if (newListingSite && newListingTitle && site) {
                      addFreeListingMutation.mutate({
                        siteName: newListingSite,
                        siteUrl: site.url,
                        listingTitle: newListingTitle,
                        listingDescription: newListingDescription || undefined,
                        category: newListingCategory || undefined,
                      });
                    }
                  }}
                  disabled={addFreeListingMutation.isPending || !newListingSite || !newListingTitle}
                  data-testid="button-create-listing"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  {addFreeListingMutation.isPending ? "Creating..." : "Create Listing"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
