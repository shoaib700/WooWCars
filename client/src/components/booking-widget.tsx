import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CalendarIcon, Clock, MapPin, Navigation, ArrowRight, CheckCircle2, Car, Users, Briefcase, CreditCard, ChevronLeft, Plane, Gift, Share2, Copy, Luggage, RotateCcw } from "lucide-react";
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
import { Switch } from "@/components/ui/switch";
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
  isReturn: z.boolean().default(false),
  returnDate: z.date().optional(),
  returnTime: z.string().optional(),
});

const detailsSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Invalid email address"),
  promoCode: z.string().optional(),
  notes: z.string().optional(),
});

type BookingStep = 1 | 2 | 3 | 4;

export default function BookingWidget() {
  const [step, setStep] = useState<BookingStep>(1);
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType | null>(null);
  const [bookingData, setBookingData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useTranslation();
  const { formatPrice, currency } = useCurrency();

  // Forms
  const locationForm = useForm<z.infer<typeof locationSchema>>({
    resolver: zodResolver(locationSchema),
    defaultValues: {
      pickup: "London Heathrow (LHR)",
      date: new Date(),
      time: "12:00",
      isReturn: false,
      returnTime: "12:00",
    },
  });

  const isReturn = locationForm.watch("isReturn");

  const detailsForm = useForm<z.infer<typeof detailsSchema>>({
    resolver: zodResolver(detailsSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      promoCode: "",
      notes: "",
    },
  });

  // Handlers
  const onLocationSubmit = (data: z.infer<typeof locationSchema>) => {
    setBookingData((prev: any) => ({ ...prev, ...data }));
    setStep(2);
  };

  const onVehicleSelect = (vehicle: VehicleType) => {
    setSelectedVehicle(vehicle);
    setBookingData((prev: any) => ({ ...prev, vehicle }));
    setStep(3);
  };

  const onDetailsSubmit = async (data: z.infer<typeof detailsSchema>) => {
    console.log('Form submitted with data:', data);
    setBookingData((prev: any) => ({ ...prev, ...data }));
    setIsSubmitting(true);
    
    try {
      console.log('Creating booking with bookingData:', bookingData);
      const pickupDateTime = new Date(bookingData.date);
      const [hours, minutes] = bookingData.time.split(':').map(Number);
      pickupDateTime.setHours(hours, minutes, 0, 0);
      
      // Calculate return date if selected
      let returnDateTime = null;
      if (bookingData.isReturn && bookingData.returnDate) {
        returnDateTime = new Date(bookingData.returnDate);
        const [rHours, rMinutes] = (bookingData.returnTime || "12:00").split(':').map(Number);
        returnDateTime.setHours(rHours, rMinutes, 0, 0);
      }

      // Calculate price with 10% discount for return
      const basePrice = (selectedVehicle?.basePrice || 45) + 10;
      const returnPrice = bookingData.isReturn ? basePrice * 0.9 : null;
      const totalPrice = basePrice + (returnPrice || 0);

      const bookingPayload = {
        customerName: data.name,
        customerEmail: data.email,
        customerPhone: data.phone,
        pickupAddress: bookingData.pickup,
        dropoffAddress: bookingData.dropoff,
        pickupDate: pickupDateTime.toISOString(),
        flightNumber: bookingData.flightNumber || null,
        vehicleType: selectedVehicle?.id || 'saloon',
        passengers: selectedVehicle?.capacity || 4,
        luggage: selectedVehicle?.luggage || 2,
        price: String(basePrice),
        currency: currency,
        notes: data.notes || null,
        promoCode: data.promoCode || null,
        isReturn: bookingData.isReturn || false,
        returnDate: returnDateTime?.toISOString() || null,
        returnPrice: returnPrice ? String(returnPrice) : null,
        paymentStatus: 'pending',
      };
      
      console.log('Sending booking payload:', bookingPayload);
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingPayload),
      });
      
      console.log('Booking response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Booking error:', errorData);
        throw new Error(errorData.error || 'Failed to create booking');
      }
      
      const booking = await response.json();
      console.log('Booking created:', booking);
      setBookingRef(booking.bookingRef);
      
      // Create Stripe checkout session for immediate payment
      const checkoutResponse = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: totalPrice,
          customerEmail: data.email,
          customerName: data.name,
          description: `Transfer: ${bookingData.pickup} to ${bookingData.dropoff}`,
          successUrl: `${window.location.origin}/booking-success?ref=${booking.bookingRef}`,
          cancelUrl: `${window.location.origin}/?cancelled=true`,
        }),
      });
      
      if (!checkoutResponse.ok) {
        // If Stripe checkout fails, still show confirmation (payment can be collected later)
        console.error('Stripe checkout creation failed');
        setStep(4);
        toast({
          title: t("booking.success"),
          description: `Booking reference: ${booking.bookingRef}. Payment link will be sent separately.`,
        });
        return;
      }
      
      const { url } = await checkoutResponse.json();
      
      if (url) {
        // Redirect to Stripe checkout
        window.location.href = url;
      } else {
        // Fallback: show confirmation
        setStep(4);
        toast({
          title: t("booking.success"),
          description: `Booking reference: ${booking.bookingRef}`,
        });
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: error.message || "Please try again. Check your details and try once more.",
        variant: "destructive",
        className: "bg-red-600 text-white border-red-700",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const copyReferral = () => {
    navigator.clipboard.writeText("LONDON10");
    toast({
      title: "Code Copied!",
      description: t("booking.referral_desc"),
    });
  };

  // Calculate Mock Price (randomized based on vehicle base price)
  const getPrice = (base: number) => {
    return formatPrice(base + 10);
  };

  return (
    <div className="w-full max-w-lg mx-auto relative z-10">
      <div className="glass-card rounded-2xl overflow-hidden backdrop-blur-xl bg-black/60 border border-white/10 shadow-2xl">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 bg-black/40">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <span className="text-primary">
                {step === 4 ? <CheckCircle2 className="w-6 h-6" /> : <Plane className="w-6 h-6" />}
              </span>
              {step === 1 && t("booking.start")}
              {step === 2 && t("booking.choose")}
              {step === 3 && t("booking.passenger")}
              {step === 4 && t("booking.confirmed")}
            </h2>
            {step > 1 && step < 4 && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-white/60 hover:text-white hover:bg-white/10"
                onClick={() => setStep((prev) => (prev - 1) as BookingStep)}
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> {t("booking.back")}
              </Button>
            )}
          </div>
          
          {/* Progress Bar */}
          {step < 4 && (
            <div className="flex gap-2 mt-4">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s} 
                  className={cn(
                    "h-1 flex-1 rounded-full transition-colors duration-300", 
                    s <= step ? "bg-primary" : "bg-white/10"
                  )} 
                />
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: LOCATIONS */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Form {...locationForm}>
                  <form onSubmit={locationForm.handleSubmit(onLocationSubmit)} className="space-y-4">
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

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={locationForm.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel className="text-white/80">{t("booking.date")}</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant={"outline"}
                                    className={cn(
                                      "w-full pl-3 text-left font-normal bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-primary",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value ? (
                                      format(field.value, "PPP")
                                    ) : (
                                      <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0 bg-zinc-900 border-zinc-800" align="start">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) =>
                                    date < new Date()
                                  }
                                  initialFocus
                                  className="bg-zinc-950 text-white rounded-md border border-zinc-800"
                                />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={locationForm.control}
                        name="time"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80">{t("booking.time")}</FormLabel>
                            <div className="relative">
                              <Clock className="absolute left-3 top-3 w-4 h-4 text-primary" />
                              <FormControl>
                                <Input type="time" className="pl-10 bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={locationForm.control}
                      name="flightNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.flight")}</FormLabel>
                          <div className="relative">
                            <Plane className="absolute left-3 top-3 w-4 h-4 text-primary" />
                            <FormControl>
                              <Input placeholder="e.g. BA123" className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-white/40 focus:border-primary/50" {...field} />
                            </FormControl>
                          </div>
                          <p className="text-[10px] text-white/40 mt-1">{t("booking.flight_hint")}</p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Return Journey Toggle */}
                    <FormField
                      control={locationForm.control}
                      name="isReturn"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                          <div className="flex items-center gap-3">
                            <RotateCcw className="w-5 h-5 text-primary" />
                            <div>
                              <FormLabel className="text-white/90 font-medium">Return Journey</FormLabel>
                              <p className="text-xs text-white/50">Add a return trip and save 10%</p>
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-return-journey"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    {/* Return Date/Time - Show only if return is selected */}
                    {isReturn && (
                      <div className="grid grid-cols-2 gap-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
                        <FormField
                          control={locationForm.control}
                          name="returnDate"
                          render={({ field }) => (
                            <FormItem className="flex flex-col">
                              <FormLabel className="text-white/80">Return Date</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "w-full pl-3 text-left font-normal bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-primary",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "PPP")
                                      ) : (
                                        <span>Pick date</span>
                                      )}
                                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                  </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-zinc-900 border-zinc-800" align="start">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) => date < new Date()}
                                    initialFocus
                                    className="bg-zinc-950 text-white rounded-md border border-zinc-800"
                                  />
                                </PopoverContent>
                              </Popover>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={locationForm.control}
                          name="returnTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-white/80">Return Time</FormLabel>
                              <div className="relative">
                                <Clock className="absolute left-3 top-3 w-4 h-4 text-primary" />
                                <FormControl>
                                  <Input type="time" className="pl-10 bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                                </FormControl>
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}

                    <Button type="submit" className="w-full bg-white text-black hover:bg-white/90 font-bold mt-4 h-14 text-lg shadow-lg border-2 border-white/50">
                      {t("booking.cta")} <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </form>
                </Form>
              </motion.div>
            )}

            {/* STEP 2: VEHICLE SELECTION */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {VEHICLES.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    onClick={() => onVehicleSelect(vehicle)}
                    className="group cursor-pointer rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 hover:border-primary/50 transition-all duration-300 relative overflow-hidden"
                  >
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                      <div className="w-full sm:w-32 h-20 shrink-0 bg-white/5 rounded-lg overflow-hidden flex items-center justify-center p-2">
                        <img 
                          src={vehicleImages[vehicle.image]} 
                          alt={vehicle.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      
                      <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-1">
                          <h3 className="font-bold text-white text-lg">{vehicle.name}</h3>
                          <span className="text-2xl font-bold text-primary">{getPrice(vehicle.basePrice)}</span>
                        </div>
                        
                        <div className="flex items-center justify-center sm:justify-start gap-4 text-sm text-white/60 mb-2">
                           <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded">
                             <Users className="w-3 h-3 text-primary" />
                             <span>{t("vehicle.capacity", { count: vehicle.capacity })}</span>
                           </div>
                           <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded">
                             <Luggage className="w-3 h-3 text-primary" />
                             <span>{t("vehicle.luggage", { count: vehicle.luggage })}</span>
                           </div>
                        </div>
                        
                        <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-2">
                          {vehicle.features.slice(0, 2).map((feature, i) => (
                             <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/60 border border-white/5">
                               {t(`vehicle.features.${feature.toLowerCase().replace(/ /g, '_').replace(/&/g, '')}` as any, feature)}
                             </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
            
            {/* STEP 3: DETAILS */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="mb-6 p-4 rounded-lg bg-primary/10 border border-primary/20 flex items-center gap-4">
                  <div className="w-16 h-12 rounded bg-white/10 flex items-center justify-center overflow-hidden shrink-0">
                     <img 
                       src={selectedVehicle ? vehicleImages[selectedVehicle.image] : ""} 
                       alt="Selected Car" 
                       className="w-full h-full object-contain p-1"
                     />
                  </div>
                  <div>
                    <h4 className="font-bold text-white">{selectedVehicle?.name}</h4>
                    <p className="text-sm text-white/60">
                      {bookingData.pickup} <span className="text-primary mx-1">➜</span> {bookingData.dropoff}
                    </p>
                  </div>
                </div>

                <Form {...detailsForm}>
                  <form onSubmit={detailsForm.handleSubmit(onDetailsSubmit)} className="space-y-4">
                    <FormField
                      control={detailsForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.name")}</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={detailsForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80">{t("booking.phone")}</FormLabel>
                            <FormControl>
                              <Input placeholder="07123 456789" className="bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={detailsForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-white/80">{t("booking.email")}</FormLabel>
                            <FormControl>
                              <Input placeholder="john@example.com" className="bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={detailsForm.control}
                      name="promoCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.promo")}</FormLabel>
                          <div className="relative">
                            <Gift className="absolute left-3 top-3 w-4 h-4 text-primary" />
                            <FormControl>
                              <Input placeholder="LONDON10" className="pl-10 bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={detailsForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white/80">{t("booking.notes")}</FormLabel>
                          <FormControl>
                            <Input placeholder="Flight number, gate code, etc..." className="bg-white/5 border-white/10 text-white focus:border-primary/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full bg-white text-black hover:bg-white/90 font-bold mt-4 h-14 text-lg shadow-lg border-2 border-white/50"
                    >
                      {isSubmitting ? "Processing..." : t("booking.confirm")}
                    </Button>
                  </form>
                </Form>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{t("booking.success")}</h3>
                {bookingRef && (
                  <div className="bg-white/10 rounded-lg px-4 py-2 mb-4 inline-block">
                    <p className="text-xs text-white/60 mb-1">Your Booking Reference</p>
                    <p className="text-lg font-mono font-bold text-primary">{bookingRef}</p>
                  </div>
                )}
                <p className="text-white/60 mb-6 max-w-xs mx-auto">
                  {t("booking.success_msg", { email: bookingData.email })}
                </p>
                
                {/* AUTO MARKETING FEATURE */}
                <div className="bg-gradient-to-r from-primary/20 to-primary/5 rounded-xl p-4 mb-6 border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-5 h-5 text-primary" />
                    <h4 className="font-bold text-white text-sm">{t("booking.referral_title", { amount: formatPrice(10) })}</h4>
                  </div>
                  <p className="text-xs text-white/70 mb-3 text-left">
                    {t("booking.referral_desc")}
                  </p>
                  <div className="flex gap-2">
                     <div className="flex-1 bg-black/40 border border-primary/30 rounded px-3 py-2 text-primary font-mono text-sm tracking-wider">
                       LONDON10
                     </div>
                     <Button size="icon" variant="outline" className="border-primary/30 hover:bg-primary/20 text-primary" onClick={copyReferral}>
                       <Copy className="w-4 h-4" />
                     </Button>
                  </div>
                </div>

                <Button 
                  onClick={() => {
                    setStep(1);
                    setBookingData({});
                    setBookingRef(null);
                    setSelectedVehicle(null);
                    locationForm.reset();
                    detailsForm.reset();
                  }}
                  variant="outline"
                  className="w-full border-white/10 text-white hover:bg-white/10"
                >
                  {t("booking.book_again")}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
