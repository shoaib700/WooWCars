import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  User, FileText, Upload, Check, X, AlertTriangle, Clock, Shield,
  LogOut, Car, RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { Driver, DriverDocument, Vehicle, VehicleDocument } from "@shared/schema";
import { DRIVER_DOCUMENT_TYPES, VEHICLE_DOCUMENT_TYPES } from "@shared/schema";

const loginSchema = z.object({
  licenseNumber: z.string().min(1, "License number is required"),
});

const documentUploadSchema = z.object({
  documentType: z.string().min(1, "Document type is required"),
  fileName: z.string().min(1, "File name is required"),
  fileUrl: z.string().optional(),
  expiryDate: z.string().optional(),
});

const formatDocumentType = (type: string) => {
  return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
};

const getExpiryStatus = (expiryDate: Date | string | null | undefined) => {
  if (!expiryDate) return null;
  const expiry = expiryDate instanceof Date ? expiryDate : new Date(expiryDate);
  const now = new Date();
  const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) return { status: 'expired', days: Math.abs(daysUntilExpiry), color: 'bg-red-500/20 text-red-400', message: `Expired ${Math.abs(daysUntilExpiry)} days ago` };
  if (daysUntilExpiry <= 30) return { status: 'expiring_soon', days: daysUntilExpiry, color: 'bg-amber-500/20 text-amber-400', message: `Expires in ${daysUntilExpiry} days` };
  return { status: 'valid', days: daysUntilExpiry, color: 'bg-green-500/20 text-green-400', message: `Valid for ${daysUntilExpiry} days` };
};

const getStatusBadge = (status: string) => {
  switch (status) {
    case 'verified': return { color: 'bg-green-500/20 text-green-400', icon: Check };
    case 'pending': return { color: 'bg-amber-500/20 text-amber-400', icon: Clock };
    case 'uploaded': return { color: 'bg-blue-500/20 text-blue-400', icon: Upload };
    case 'rejected': return { color: 'bg-red-500/20 text-red-400', icon: X };
    case 'expired': return { color: 'bg-gray-500/20 text-gray-400', icon: AlertTriangle };
    default: return { color: 'bg-gray-500/20 text-gray-400', icon: Clock };
  }
};

export default function DriverPortal() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [loggedInDriver, setLoggedInDriver] = useState<Driver | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadType, setUploadType] = useState<'driver' | 'vehicle'>('driver');

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { licenseNumber: "" },
  });

  const uploadForm = useForm<z.infer<typeof documentUploadSchema>>({
    resolver: zodResolver(documentUploadSchema),
    defaultValues: {
      documentType: "",
      fileName: "",
      fileUrl: "",
      expiryDate: "",
    },
  });

  const { data: drivers = [] } = useQuery<Driver[]>({
    queryKey: ["/api/drivers"],
    queryFn: async () => {
      const res = await fetch("/api/drivers");
      if (!res.ok) throw new Error("Failed to fetch drivers");
      return res.json();
    },
  });

  const { data: driverDocuments = [], refetch: refetchDriverDocs } = useQuery<DriverDocument[]>({
    queryKey: ["/api/driver-documents/driver", loggedInDriver?.id],
    queryFn: async () => {
      if (!loggedInDriver) return [];
      const res = await fetch(`/api/driver-documents/driver/${loggedInDriver.id}`);
      if (!res.ok) throw new Error("Failed to fetch documents");
      return res.json();
    },
    enabled: !!loggedInDriver,
  });

  const { data: vehicles = [] } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
    queryFn: async () => {
      const res = await fetch("/api/vehicles");
      if (!res.ok) throw new Error("Failed to fetch vehicles");
      return res.json();
    },
    enabled: !!loggedInDriver,
  });

  const driverVehicle = vehicles.find(v => v.driverId === loggedInDriver?.id);

  const { data: vehicleDocuments = [], refetch: refetchVehicleDocs } = useQuery<VehicleDocument[]>({
    queryKey: ["/api/vehicle-documents/vehicle", driverVehicle?.id],
    queryFn: async () => {
      if (!driverVehicle) return [];
      const res = await fetch(`/api/vehicle-documents/vehicle/${driverVehicle.id}`);
      if (!res.ok) throw new Error("Failed to fetch vehicle documents");
      return res.json();
    },
    enabled: !!driverVehicle,
  });

  const handleLogin = (data: z.infer<typeof loginSchema>) => {
    const driver = drivers.find(d => 
      d.licenseNumber.toLowerCase() === data.licenseNumber.toLowerCase()
    );
    if (driver) {
      setLoggedInDriver(driver);
      toast({ title: "Welcome!", description: `Logged in as ${driver.name}` });
    } else {
      toast({ 
        title: "Login Failed", 
        description: "No driver found with that license number",
        variant: "destructive"
      });
    }
  };

  const handleLogout = () => {
    setLoggedInDriver(null);
    loginForm.reset();
  };

  const uploadDriverDocMutation = useMutation({
    mutationFn: async (data: z.infer<typeof documentUploadSchema>) => {
      const payload = {
        driverId: loggedInDriver!.id,
        documentType: data.documentType,
        fileName: data.fileName,
        fileUrl: data.fileUrl || null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
        status: "uploaded",
      };
      const res = await fetch("/api/driver-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to upload document");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/driver-documents/driver", loggedInDriver?.id] });
      toast({ title: "Document Uploaded", description: "Your document has been submitted for verification" });
      setShowUploadDialog(false);
      uploadForm.reset();
    },
    onError: () => {
      toast({ title: "Upload Failed", description: "Could not upload document. It may already exist.", variant: "destructive" });
    },
  });

  const uploadVehicleDocMutation = useMutation({
    mutationFn: async (data: z.infer<typeof documentUploadSchema>) => {
      const payload = {
        vehicleId: driverVehicle!.id,
        documentType: data.documentType,
        fileName: data.fileName,
        fileUrl: data.fileUrl || null,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
        status: "uploaded",
      };
      const res = await fetch("/api/vehicle-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to upload document");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vehicle-documents/vehicle", driverVehicle?.id] });
      toast({ title: "Document Uploaded", description: "Your vehicle document has been submitted for verification" });
      setShowUploadDialog(false);
      uploadForm.reset();
    },
    onError: () => {
      toast({ title: "Upload Failed", description: "Could not upload document. It may already exist.", variant: "destructive" });
    },
  });

  const handleUpload = (data: z.infer<typeof documentUploadSchema>) => {
    if (uploadType === 'driver') {
      uploadDriverDocMutation.mutate(data);
    } else if (driverVehicle) {
      uploadVehicleDocMutation.mutate(data);
    } else {
      toast({ title: "Error", description: "No vehicle assigned to upload documents for", variant: "destructive" });
      setShowUploadDialog(false);
    }
  };

  const openUploadDialog = (type: 'driver' | 'vehicle') => {
    setUploadType(type);
    uploadForm.reset();
    setShowUploadDialog(true);
  };

  const getDocumentsList = (type: 'driver' | 'vehicle') => {
    const docTypes = type === 'driver' ? DRIVER_DOCUMENT_TYPES : VEHICLE_DOCUMENT_TYPES;
    const existingDocs = type === 'driver' ? driverDocuments : vehicleDocuments;
    
    return docTypes.map(docType => {
      const existing = existingDocs.find(d => d.documentType === docType);
      return {
        type: docType,
        displayName: formatDocumentType(docType),
        document: existing,
      };
    });
  };

  const alertCount = [...driverDocuments, ...vehicleDocuments].filter(doc => {
    const expiry = getExpiryStatus(doc.expiryDate);
    return expiry && (expiry.status === 'expired' || expiry.status === 'expiring_soon');
  }).length;

  if (!loggedInDriver) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-zinc-900 border-zinc-800">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl text-white">Driver Portal</CardTitle>
            <CardDescription className="text-white/60">
              Enter your TFL license number to access your documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...loginForm}>
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <FormField
                  control={loginForm.control}
                  name="licenseNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">TFL License Number</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="PHV-123456" 
                          className="bg-white/5 border-white/10 text-white" 
                          data-testid="input-license-number"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full bg-primary text-black hover:bg-primary/90"
                  data-testid="button-login"
                >
                  Access Portal
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="border-b border-white/10 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold" data-testid="text-driver-name">{loggedInDriver.name}</h1>
                <p className="text-sm text-white/60">License: {loggedInDriver.licenseNumber}</p>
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
                onClick={() => { refetchDriverDocs(); refetchVehicleDocs(); }}
                className="border-white/10 hover:bg-white/10"
                data-testid="button-refresh"
              >
                <RefreshCw className="w-4 h-4 mr-2" /> Refresh
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
                className="border-white/10 hover:bg-white/10"
                data-testid="button-logout"
              >
                <LogOut className="w-4 h-4 mr-2" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-white flex items-center gap-2">
                <FileText className="w-5 h-5" /> Driver Documents
              </CardTitle>
              <CardDescription className="text-white/60">
                TFL required documents for your private hire license
              </CardDescription>
            </div>
            <Button 
              onClick={() => openUploadDialog('driver')}
              className="bg-primary text-black hover:bg-primary/90"
              data-testid="button-upload-driver-doc"
            >
              <Upload className="w-4 h-4 mr-2" /> Upload Document
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {getDocumentsList('driver').map(({ type, displayName, document }) => {
                const statusInfo = document ? getStatusBadge(document.status) : null;
                const expiryInfo = document ? getExpiryStatus(document.expiryDate) : null;
                const StatusIcon = statusInfo?.icon || Clock;
                
                return (
                  <div 
                    key={type}
                    className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                    data-testid={`doc-driver-${type}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${document ? statusInfo?.color : 'bg-gray-500/20'}`}>
                        <StatusIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{displayName}</p>
                        {document ? (
                          <div className="flex items-center gap-2 text-sm">
                            <Badge className={statusInfo?.color || ''}>
                              {document.status}
                            </Badge>
                            {expiryInfo && (
                              <span className={expiryInfo.color.replace('bg-', 'text-').replace('/20', '')}>
                                {expiryInfo.message}
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-white/40">Not uploaded</p>
                        )}
                      </div>
                    </div>
                    {document?.fileName && (
                      <span className="text-sm text-white/40">{document.fileName}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {driverVehicle && (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Car className="w-5 h-5" /> Vehicle Documents
                </CardTitle>
                <CardDescription className="text-white/60">
                  {driverVehicle.make} {driverVehicle.model} ({driverVehicle.registrationNumber})
                </CardDescription>
              </div>
              <Button 
                onClick={() => openUploadDialog('vehicle')}
                className="bg-primary text-black hover:bg-primary/90"
                data-testid="button-upload-vehicle-doc"
              >
                <Upload className="w-4 h-4 mr-2" /> Upload Document
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {getDocumentsList('vehicle').map(({ type, displayName, document }) => {
                  const statusInfo = document ? getStatusBadge(document.status) : null;
                  const expiryInfo = document ? getExpiryStatus(document.expiryDate) : null;
                  const StatusIcon = statusInfo?.icon || Clock;
                  
                  return (
                    <div 
                      key={type}
                      className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10"
                      data-testid={`doc-vehicle-${type}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${document ? statusInfo?.color : 'bg-gray-500/20'}`}>
                          <StatusIcon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-white">{displayName}</p>
                          {document ? (
                            <div className="flex items-center gap-2 text-sm">
                              <Badge className={statusInfo?.color || ''}>
                                {document.status}
                              </Badge>
                              {expiryInfo && (
                                <span className={expiryInfo.color.replace('bg-', 'text-').replace('/20', '')}>
                                  {expiryInfo.message}
                                </span>
                              )}
                            </div>
                          ) : (
                            <p className="text-sm text-white/40">Not uploaded</p>
                          )}
                        </div>
                      </div>
                      {document?.fileName && (
                        <span className="text-sm text-white/40">{document.fileName}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {!driverVehicle && (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="py-8 text-center">
              <Car className="w-12 h-12 mx-auto text-white/20 mb-3" />
              <p className="text-white/60">No vehicle assigned to your account</p>
              <p className="text-sm text-white/40">Contact admin to assign a vehicle</p>
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
          <DialogHeader>
            <DialogTitle>
              Upload {uploadType === 'driver' ? 'Driver' : 'Vehicle'} Document
            </DialogTitle>
          </DialogHeader>
          <Form {...uploadForm}>
            <form onSubmit={uploadForm.handleSubmit(handleUpload)} className="space-y-4 mt-4">
              <FormField
                control={uploadForm.control}
                name="documentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="bg-white/5 border-white/10" data-testid="select-document-type">
                          <SelectValue placeholder="Select document type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-zinc-900 border-zinc-800">
                        {(uploadType === 'driver' ? DRIVER_DOCUMENT_TYPES : VEHICLE_DOCUMENT_TYPES).map(type => (
                          <SelectItem key={type} value={type}>
                            {formatDocumentType(type)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={uploadForm.control}
                name="fileName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File Name</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g., phv_license_2024.pdf" 
                        className="bg-white/5 border-white/10" 
                        data-testid="input-file-name"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={uploadForm.control}
                name="fileUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File URL (optional)</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="https://..." 
                        className="bg-white/5 border-white/10" 
                        data-testid="input-file-url"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={uploadForm.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date (if applicable)</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        className="bg-white/5 border-white/10" 
                        data-testid="input-expiry-date"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full bg-primary text-black hover:bg-primary/90"
                data-testid="button-submit-upload"
              >
                <Upload className="w-4 h-4 mr-2" /> Upload Document
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
