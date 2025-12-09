import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon, Clock, MapPin, Navigation, ArrowRight, CheckCircle2, Car, Users, Briefcase, CreditCard, ChevronLeft, Plane, Gift, Share2, Copy, Luggage } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { VEHICLES, VehicleType } from "@/lib/mock-data";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useCurrency } from "@/lib/currency-context";
import { AddressAutocomplete } from "@/components/address-autocomplete";

// Import vehicle images
import saloonImg from '@assets/generated_images/modern_white_saloon_car_side_profile_studio_shot.png';
import estateImg from '@assets/generated_images/modern_estate_car_side_profile_studio_shot.png';
import executiveImg from '@assets/generated_images/luxury_executive_black_car_side_profile_studio_shot.png';
import mpvImg from '@assets/generated_images/silver_mpv_6_seater_side_profile_studio_shot.png';
import minibusImg from '@assets/generated_images/black_8_seater_minibus_side_profile_studio_shot.png';

const vehicleImages: Record<string, string> = {
  saloon: saloonImg,
  estate: estateImg,
  executive: executiveImg,
  mpv: mpvImg,
  minibus: minibusImg
};

// Validation Schemas
const locationSchema = z.object({
  pickup: z.string().min(3, "Pickup location is required"),
  dropoff: z.string().min(3, "Dropoff location is required"),
  date: z.date({ required_error: "Date is required" }),
  time: z.string().min(1, "Time is required"),
  flightNumber: z.string().optional(),
});
// ... (rest of file)
// Inside BookingWidget component:

// REPLACE THIS SECTION:
/*
                    <FormField
                      control={locationForm.control}
                      name="pickup"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.pickup")}</FormLabel>
                          <div className="relative">
                            <MapPin className="absolute left-3 top-3 w-4 h-4 text-primary" />
                            <FormControl>
                              <Input placeholder="e.g. Heathrow Terminal 5" className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-primary/50" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={locationForm.control}
                      name="dropoff"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.dropoff")}</FormLabel>
                          <div className="relative">
                            <Navigation className="absolute left-3 top-3 w-4 h-4 text-primary" />
                            <FormControl>
                              <Input placeholder="e.g. Oxford, UK" className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-primary/50" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
*/

// WITH THIS SECTION:

                  <FormField
                      control={locationForm.control}
                      name="pickup"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.pickup")}</FormLabel>
                          <FormControl>
                            <AddressAutocomplete 
                              value={field.value} 
                              onChange={field.onChange} 
                              placeholder="e.g. Heathrow Terminal 5"
                              icon={<MapPin className="w-4 h-4" />}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={locationForm.control}
                      name="dropoff"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.dropoff")}</FormLabel>
                          <FormControl>
                            <AddressAutocomplete 
                              value={field.value} 
                              onChange={field.onChange} 
                              placeholder="e.g. Oxford, UK"
                              icon={<Navigation className="w-4 h-4" />}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

