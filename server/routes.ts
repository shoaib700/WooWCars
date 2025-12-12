import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertBookingSchema, insertDriverSchema, insertContactMessageSchema,
  insertMileageRateSchema, insertPostcodeZoneSchema, insertPostcodePriceSchema,
  insertVehicleTypeSchema, insertPromotionSchema,
  insertVehicleSchema, insertDriverDocumentSchema, insertVehicleDocumentSchema,
  driverDocumentTypeSchema, vehicleDocumentTypeSchema, documentStatusSchema,
  insertSeoBlogSchema, insertAdAccountSchema, insertAdCampaignSchema, insertAdCampaignMetricSchema,
  insertDirectorySubmissionSchema, insertSocialPostSchema, insertBacklinkOpportunitySchema,
  insertFreeListingSchema, insertTrafficChannelSchema,
  insertAiContentVariantSchema, insertAiOptimizationRunSchema, insertSectorProfileSchema,
  insertAiGeneratedImageSchema, insertAiBudgetSettingsSchema
} from "@shared/schema";
import { AIEngine } from "./aiEngine";
import { FreeContentEngine } from "./freeContentEngine";
import { z } from "zod";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

const bookingStatusSchema = z.enum(['pending', 'confirmed', 'assigned', 'in_progress', 'completed', 'cancelled', 'on_hold', 'postponed']);
const driverStatusSchema = z.enum(['available', 'busy', 'offline']);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Admin Authentication
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
  
  if (!ADMIN_PASSWORD) {
    console.warn("WARNING: ADMIN_PASSWORD environment variable not set. Admin login will be unavailable.");
  }
  
  app.post("/api/admin/login", (req, res) => {
    if (!ADMIN_PASSWORD) {
      return res.status(503).json({ error: "Admin login not configured" });
    }
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
      req.session.isAdmin = true;
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Invalid password" });
    }
  });
  
  app.post("/api/admin/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to logout" });
      }
      res.json({ success: true });
    });
  });
  
  app.get("/api/admin/check", (req, res) => {
    res.json({ isAdmin: req.session.isAdmin === true });
  });
  
  // Admin authentication middleware - protects admin-only API routes
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.session?.isAdmin === true) {
      next();
    } else {
      res.status(401).json({ error: "Unauthorized - admin login required" });
    }
  };
  
  // Bookings API (GET all requires admin, POST is public for customers)
  app.get("/api/bookings", requireAdmin, async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bookings" });
    }
  });

  app.get("/api/bookings/:id", requireAdmin, async (req, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking" });
    }
  });

  app.get("/api/bookings/ref/:ref", async (req, res) => {
    try {
      const booking = await storage.getBookingByRef(req.params.ref);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch booking" });
    }
  });

  app.post("/api/bookings", async (req, res) => {
    try {
      console.log('Received booking request:', JSON.stringify(req.body, null, 2));
      
      // Convert date strings to Date objects
      const processedBody = {
        ...req.body,
        pickupDate: req.body.pickupDate ? new Date(req.body.pickupDate) : undefined,
        returnDate: req.body.returnDate ? new Date(req.body.returnDate) : null,
      };
      
      const parsed = insertBookingSchema.safeParse(processedBody);
      if (!parsed.success) {
        console.error('Booking validation failed:', parsed.error.errors);
        return res.status(400).json({ 
          error: "Invalid booking data", 
          details: parsed.error.errors.map(e => `${e.path.join('.')}: ${e.message}`)
        });
      }
      const booking = await storage.createBooking(parsed.data);
      console.log('Booking created successfully:', booking.bookingRef);
      res.status(201).json(booking);
    } catch (error: any) {
      console.error('Failed to create booking:', error);
      res.status(500).json({ error: error.message || "Failed to create booking" });
    }
  });

  app.patch("/api/bookings/:id/status", requireAdmin, async (req, res) => {
    try {
      const parsed = bookingStatusSchema.safeParse(req.body.status);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid status", validStatuses: bookingStatusSchema.options });
      }
      
      let booking;
      if (parsed.data === 'completed') {
        booking = await storage.completeBooking(req.params.id);
      } else {
        booking = await storage.updateBookingStatus(req.params.id, parsed.data);
      }
      
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      res.status(500).json({ error: "Failed to update booking status" });
    }
  });

  app.patch("/api/bookings/:id/assign", requireAdmin, async (req, res) => {
    try {
      const { driverId } = req.body;
      if (!driverId) {
        return res.status(400).json({ error: "Driver ID is required" });
      }
      const booking = await storage.assignDriver(req.params.id, driverId);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error: any) {
      if (error.message === 'Driver not available') {
        return res.status(400).json({ error: "Driver is not available" });
      }
      res.status(500).json({ error: "Failed to assign driver" });
    }
  });

  app.patch("/api/bookings/:id", requireAdmin, async (req, res) => {
    try {
      const booking = await storage.updateBooking(req.params.id, req.body);
      if (!booking) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json(booking);
    } catch (error) {
      console.error("Failed to update booking:", error);
      res.status(500).json({ error: "Failed to update booking" });
    }
  });

  app.delete("/api/bookings/:id", requireAdmin, async (req, res) => {
    try {
      const deleted = await storage.deleteBooking(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Booking not found" });
      }
      res.json({ success: true, message: "Booking deleted" });
    } catch (error: any) {
      console.error("Failed to delete booking:", error);
      res.status(400).json({ error: error.message || "Failed to delete booking" });
    }
  });

  // Stripe Payment API
  app.get("/api/stripe/config", async (req, res) => {
    try {
      const publishableKey = await getStripePublishableKey();
      res.json({ publishableKey });
    } catch (error) {
      console.error("Failed to get Stripe config:", error);
      res.status(500).json({ error: "Failed to get Stripe configuration" });
    }
  });

  app.post("/api/checkout/create-session", async (req, res) => {
    try {
      const { bookingId, amount, customerEmail, customerName, description, successUrl, cancelUrl } = req.body;
      
      if (!bookingId || !amount) {
        return res.status(400).json({ error: "Booking ID and amount are required" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'gbp',
            product_data: {
              name: description || 'London Transfer Booking',
              description: `Booking Reference: ${bookingId}`,
            },
            unit_amount: Math.round(amount * 100),
          },
          quantity: 1,
        }],
        mode: 'payment',
        customer_email: customerEmail,
        metadata: {
          bookingId,
          customerName,
        },
        success_url: successUrl || `${baseUrl}/booking-success?session_id={CHECKOUT_SESSION_ID}&ref=${bookingId}`,
        cancel_url: cancelUrl || `${baseUrl}/?cancelled=true`,
      });

      await storage.updateBooking(bookingId, { stripeSessionId: session.id });

      res.json({ url: session.url, sessionId: session.id });
    } catch (error: any) {
      console.error("Failed to create checkout session:", error);
      res.status(500).json({ error: "Failed to create payment session" });
    }
  });

  app.post("/api/checkout/create-payment-link", requireAdmin, async (req, res) => {
    try {
      const { bookingId, amount, customerEmail, customerName, description } = req.body;
      
      if (!bookingId || !amount) {
        return res.status(400).json({ error: "Booking ID and amount are required" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;

      const product = await stripe.products.create({
        name: description || 'London Transfer Booking',
        metadata: { bookingId, customerName },
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: Math.round(amount * 100),
        currency: 'gbp',
      });

      const paymentLink = await stripe.paymentLinks.create({
        line_items: [{ price: price.id, quantity: 1 }],
        metadata: { bookingId, customerName },
        after_completion: {
          type: 'redirect',
          redirect: { url: `${baseUrl}/payment-success?booking=${bookingId}` },
        },
      });

      if (bookingId) {
        await storage.updateBooking(bookingId, { 
          paymentLink: paymentLink.url,
          paymentStatus: 'pending' 
        } as any);
      }

      res.json({ 
        url: paymentLink.url, 
        paymentLinkId: paymentLink.id,
        message: customerEmail ? `Payment link ready to send to ${customerEmail}` : 'Payment link created'
      });
    } catch (error: any) {
      console.error("Failed to create payment link:", error);
      res.status(500).json({ error: "Failed to create payment link" });
    }
  });

  app.get("/api/checkout/session/:sessionId", async (req, res) => {
    try {
      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
      
      if (session.payment_status === 'paid' && session.metadata?.bookingId) {
        await storage.updateBooking(session.metadata.bookingId, { 
          paymentStatus: 'paid',
          status: 'confirmed'
        } as any);
      }
      
      res.json({ 
        paymentStatus: session.payment_status,
        bookingId: session.metadata?.bookingId,
        customerEmail: session.customer_details?.email,
      });
    } catch (error: any) {
      console.error("Failed to get session:", error);
      res.status(500).json({ error: "Failed to retrieve payment session" });
    }
  });

  // Drivers API (all admin-only)
  app.get("/api/drivers", requireAdmin, async (req, res) => {
    try {
      const drivers = await storage.getDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });

  app.get("/api/drivers/available", requireAdmin, async (req, res) => {
    try {
      const drivers = await storage.getAvailableDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch available drivers" });
    }
  });

  app.get("/api/drivers/:id", requireAdmin, async (req, res) => {
    try {
      const driver = await storage.getDriver(req.params.id);
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch driver" });
    }
  });

  app.post("/api/drivers", requireAdmin, async (req, res) => {
    try {
      const parsed = insertDriverSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid driver data", details: parsed.error.errors });
      }
      const driver = await storage.createDriver(parsed.data);
      res.status(201).json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to create driver" });
    }
  });

  app.patch("/api/drivers/:id/status", requireAdmin, async (req, res) => {
    try {
      const parsed = driverStatusSchema.safeParse(req.body.status);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid status", validStatuses: driverStatusSchema.options });
      }
      const driver = await storage.updateDriverStatus(req.params.id, parsed.data);
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to update driver status" });
    }
  });

  // Contact Messages API (GET/PATCH admin-only, POST public for customers)
  app.get("/api/contact", requireAdmin, async (req, res) => {
    try {
      const messages = await storage.getContactMessages();
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contact messages" });
    }
  });

  app.post("/api/contact", async (req, res) => {
    try {
      const parsed = insertContactMessageSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid message data", details: parsed.error.errors });
      }
      const message = await storage.createContactMessage(parsed.data);
      res.status(201).json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.patch("/api/contact/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      const message = await storage.updateContactMessageStatus(req.params.id, status);
      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to update message status" });
    }
  });

  // Mileage Rates API (all admin-only)
  app.get("/api/mileage-rates", requireAdmin, async (req, res) => {
    try {
      const rates = await storage.getMileageRates();
      res.json(rates);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch mileage rates" });
    }
  });

  app.post("/api/mileage-rates", requireAdmin, async (req, res) => {
    try {
      const parsed = insertMileageRateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid mileage rate data", details: parsed.error.errors });
      }
      const rate = await storage.createMileageRate(parsed.data);
      res.status(201).json(rate);
    } catch (error) {
      res.status(500).json({ error: "Failed to create mileage rate" });
    }
  });

  app.patch("/api/mileage-rates/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertMileageRateSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid mileage rate data", details: parsed.error.errors });
      }
      const rate = await storage.updateMileageRate(req.params.id, parsed.data);
      if (!rate) {
        return res.status(404).json({ error: "Mileage rate not found" });
      }
      res.json(rate);
    } catch (error) {
      res.status(500).json({ error: "Failed to update mileage rate" });
    }
  });

  app.delete("/api/mileage-rates/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteMileageRate(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete mileage rate" });
    }
  });

  // Postcode Zones API
  app.get("/api/postcode-zones", requireAdmin, async (req, res) => {
    try {
      const zones = await storage.getPostcodeZones();
      res.json(zones);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch postcode zones" });
    }
  });

  app.post("/api/postcode-zones", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPostcodeZoneSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid postcode zone data", details: parsed.error.errors });
      }
      const zone = await storage.createPostcodeZone(parsed.data);
      res.status(201).json(zone);
    } catch (error) {
      res.status(500).json({ error: "Failed to create postcode zone" });
    }
  });

  app.patch("/api/postcode-zones/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPostcodeZoneSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid postcode zone data", details: parsed.error.errors });
      }
      const zone = await storage.updatePostcodeZone(req.params.id, parsed.data);
      if (!zone) {
        return res.status(404).json({ error: "Postcode zone not found" });
      }
      res.json(zone);
    } catch (error) {
      res.status(500).json({ error: "Failed to update postcode zone" });
    }
  });

  app.delete("/api/postcode-zones/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deletePostcodeZone(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete postcode zone" });
    }
  });

  // Postcode Prices API
  app.get("/api/postcode-prices", requireAdmin, async (req, res) => {
    try {
      const prices = await storage.getPostcodePrices();
      res.json(prices);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch postcode prices" });
    }
  });

  app.post("/api/postcode-prices", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPostcodePriceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid postcode price data", details: parsed.error.errors });
      }
      const price = await storage.createPostcodePrice(parsed.data);
      res.status(201).json(price);
    } catch (error) {
      res.status(500).json({ error: "Failed to create postcode price" });
    }
  });

  app.patch("/api/postcode-prices/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPostcodePriceSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid postcode price data", details: parsed.error.errors });
      }
      const price = await storage.updatePostcodePrice(req.params.id, parsed.data);
      if (!price) {
        return res.status(404).json({ error: "Postcode price not found" });
      }
      res.json(price);
    } catch (error) {
      res.status(500).json({ error: "Failed to update postcode price" });
    }
  });

  app.delete("/api/postcode-prices/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deletePostcodePrice(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete postcode price" });
    }
  });

  // Vehicle Types API
  app.get("/api/vehicle-types", requireAdmin, async (req, res) => {
    try {
      const types = await storage.getVehicleTypes();
      res.json(types);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle types" });
    }
  });

  app.post("/api/vehicle-types", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleTypeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid vehicle type data", details: parsed.error.errors });
      }
      const type = await storage.createVehicleType(parsed.data);
      res.status(201).json(type);
    } catch (error) {
      res.status(500).json({ error: "Failed to create vehicle type" });
    }
  });

  app.patch("/api/vehicle-types/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleTypeSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid vehicle type data", details: parsed.error.errors });
      }
      const type = await storage.updateVehicleType(req.params.id, parsed.data);
      if (!type) {
        return res.status(404).json({ error: "Vehicle type not found" });
      }
      res.json(type);
    } catch (error) {
      res.status(500).json({ error: "Failed to update vehicle type" });
    }
  });

  app.delete("/api/vehicle-types/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteVehicleType(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete vehicle type" });
    }
  });

  // Promotions API
  app.get("/api/promotions", requireAdmin, async (req, res) => {
    try {
      const promos = await storage.getPromotions();
      res.json(promos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch promotions" });
    }
  });

  app.get("/api/promotions/code/:code", requireAdmin, async (req, res) => {
    try {
      const promo = await storage.getPromotionByCode(req.params.code);
      if (!promo) {
        return res.status(404).json({ error: "Promotion not found" });
      }
      res.json(promo);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch promotion" });
    }
  });

  app.post("/api/promotions", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPromotionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid promotion data", details: parsed.error.errors });
      }
      const promo = await storage.createPromotion(parsed.data);
      res.status(201).json(promo);
    } catch (error) {
      res.status(500).json({ error: "Failed to create promotion" });
    }
  });

  app.patch("/api/promotions/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertPromotionSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid promotion data", details: parsed.error.errors });
      }
      const promo = await storage.updatePromotion(req.params.id, parsed.data);
      if (!promo) {
        return res.status(404).json({ error: "Promotion not found" });
      }
      res.json(promo);
    } catch (error) {
      res.status(500).json({ error: "Failed to update promotion" });
    }
  });

  app.delete("/api/promotions/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deletePromotion(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete promotion" });
    }
  });

  // Vehicles API
  app.get("/api/vehicles", requireAdmin, async (req, res) => {
    try {
      const vehicles = await storage.getVehicles();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.get("/api/vehicles/:id", requireAdmin, async (req, res) => {
    try {
      const vehicle = await storage.getVehicle(req.params.id);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle" });
    }
  });

  app.get("/api/vehicles/driver/:driverId", requireAdmin, async (req, res) => {
    try {
      const vehicles = await storage.getVehiclesByDriver(req.params.driverId);
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.post("/api/vehicles", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid vehicle data", details: parsed.error.errors });
      }
      const vehicle = await storage.createVehicle(parsed.data);
      res.status(201).json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to create vehicle" });
    }
  });

  app.patch("/api/vehicles/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid vehicle data", details: parsed.error.errors });
      }
      const vehicle = await storage.updateVehicle(req.params.id, parsed.data);
      if (!vehicle) {
        return res.status(404).json({ error: "Vehicle not found" });
      }
      res.json(vehicle);
    } catch (error) {
      res.status(500).json({ error: "Failed to update vehicle" });
    }
  });

  app.delete("/api/vehicles/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteVehicle(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete vehicle" });
    }
  });

  // Driver Documents API
  app.get("/api/driver-documents", requireAdmin, async (req, res) => {
    try {
      const docs = await storage.getDriverDocuments();
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch driver documents" });
    }
  });

  app.get("/api/driver-documents/:id", requireAdmin, async (req, res) => {
    try {
      const doc = await storage.getDriverDocument(req.params.id);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.get("/api/driver-documents/driver/:driverId", requireAdmin, async (req, res) => {
    try {
      const docs = await storage.getDriverDocumentsByDriver(req.params.driverId);
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/driver-documents", requireAdmin, async (req, res) => {
    try {
      const parsed = insertDriverDocumentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      const typeValid = driverDocumentTypeSchema.safeParse(parsed.data.documentType);
      if (!typeValid.success) {
        return res.status(400).json({ error: "Invalid document type", validTypes: driverDocumentTypeSchema.options });
      }
      if (parsed.data.status) {
        const statusValid = documentStatusSchema.safeParse(parsed.data.status);
        if (!statusValid.success) {
          return res.status(400).json({ error: "Invalid status", validStatuses: documentStatusSchema.options });
        }
      }
      const doc = await storage.createDriverDocument(parsed.data);
      res.status(201).json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to create document" });
    }
  });

  app.patch("/api/driver-documents/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertDriverDocumentSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      if (parsed.data.documentType) {
        const typeValid = driverDocumentTypeSchema.safeParse(parsed.data.documentType);
        if (!typeValid.success) {
          return res.status(400).json({ error: "Invalid document type", validTypes: driverDocumentTypeSchema.options });
        }
      }
      if (parsed.data.status) {
        const statusValid = documentStatusSchema.safeParse(parsed.data.status);
        if (!statusValid.success) {
          return res.status(400).json({ error: "Invalid status", validStatuses: documentStatusSchema.options });
        }
      }
      const doc = await storage.updateDriverDocument(req.params.id, parsed.data);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to update document" });
    }
  });

  app.patch("/api/driver-documents/:id/verify", requireAdmin, async (req, res) => {
    try {
      const { verifiedBy } = req.body;
      if (!verifiedBy) {
        return res.status(400).json({ error: "Verifier ID is required" });
      }
      const doc = await storage.verifyDriverDocument(req.params.id, verifiedBy);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to verify document" });
    }
  });

  app.delete("/api/driver-documents/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteDriverDocument(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Vehicle Documents API
  app.get("/api/vehicle-documents", requireAdmin, async (req, res) => {
    try {
      const docs = await storage.getVehicleDocuments();
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicle documents" });
    }
  });

  app.get("/api/vehicle-documents/:id", requireAdmin, async (req, res) => {
    try {
      const doc = await storage.getVehicleDocument(req.params.id);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch document" });
    }
  });

  app.get("/api/vehicle-documents/vehicle/:vehicleId", requireAdmin, async (req, res) => {
    try {
      const docs = await storage.getVehicleDocumentsByVehicle(req.params.vehicleId);
      res.json(docs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/vehicle-documents", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleDocumentSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      const typeValid = vehicleDocumentTypeSchema.safeParse(parsed.data.documentType);
      if (!typeValid.success) {
        return res.status(400).json({ error: "Invalid document type", validTypes: vehicleDocumentTypeSchema.options });
      }
      if (parsed.data.status) {
        const statusValid = documentStatusSchema.safeParse(parsed.data.status);
        if (!statusValid.success) {
          return res.status(400).json({ error: "Invalid status", validStatuses: documentStatusSchema.options });
        }
      }
      const doc = await storage.createVehicleDocument(parsed.data);
      res.status(201).json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to create document" });
    }
  });

  app.patch("/api/vehicle-documents/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertVehicleDocumentSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid document data", details: parsed.error.errors });
      }
      if (parsed.data.documentType) {
        const typeValid = vehicleDocumentTypeSchema.safeParse(parsed.data.documentType);
        if (!typeValid.success) {
          return res.status(400).json({ error: "Invalid document type", validTypes: vehicleDocumentTypeSchema.options });
        }
      }
      if (parsed.data.status) {
        const statusValid = documentStatusSchema.safeParse(parsed.data.status);
        if (!statusValid.success) {
          return res.status(400).json({ error: "Invalid status", validStatuses: documentStatusSchema.options });
        }
      }
      const doc = await storage.updateVehicleDocument(req.params.id, parsed.data);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to update document" });
    }
  });

  app.patch("/api/vehicle-documents/:id/verify", requireAdmin, async (req, res) => {
    try {
      const { verifiedBy } = req.body;
      if (!verifiedBy) {
        return res.status(400).json({ error: "Verifier ID is required" });
      }
      const doc = await storage.verifyVehicleDocument(req.params.id, verifiedBy);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }
      res.json(doc);
    } catch (error) {
      res.status(500).json({ error: "Failed to verify document" });
    }
  });

  app.delete("/api/vehicle-documents/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteVehicleDocument(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // SEO Engine API Routes
  app.get("/api/seo/tasks", requireAdmin, async (req, res) => {
    try {
      const tasks = await storage.getSeoTasks();
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch SEO tasks" });
    }
  });

  app.post("/api/seo/tasks/:id/run", requireAdmin, async (req, res) => {
    try {
      const { seoEngine } = await import("./seoEngine");
      await seoEngine.runTaskManually(req.params.id);
      res.json({ success: true, message: "Task triggered" });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to run task" });
    }
  });

  app.post("/api/seo/tasks/:id/pause", requireAdmin, async (req, res) => {
    try {
      const { seoEngine } = await import("./seoEngine");
      const task = await seoEngine.pauseTask(req.params.id);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to pause task" });
    }
  });

  app.post("/api/seo/tasks/:id/resume", requireAdmin, async (req, res) => {
    try {
      const { seoEngine } = await import("./seoEngine");
      const task = await seoEngine.resumeTask(req.params.id);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: "Failed to resume task" });
    }
  });

  app.get("/api/seo/activity", requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getSeoActivityLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activity logs" });
    }
  });

  app.get("/api/seo/assets", requireAdmin, async (req, res) => {
    try {
      const assets = await storage.getSeoAssets();
      res.json(assets);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch SEO assets" });
    }
  });

  app.patch("/api/seo/assets/:id/deploy", requireAdmin, async (req, res) => {
    try {
      const asset = await storage.updateSeoAsset(req.params.id, {
        isDeployed: true,
        deployedAt: new Date(),
        status: 'deployed',
      });
      res.json(asset);
    } catch (error) {
      res.status(500).json({ error: "Failed to deploy asset" });
    }
  });

  app.get("/api/seo/metrics", requireAdmin, async (req, res) => {
    try {
      const metrics = await storage.getSeoMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch SEO metrics" });
    }
  });

  // SEO Website Management
  app.get("/api/seo/websites", requireAdmin, async (req, res) => {
    try {
      const websites = await storage.getSeoWebsites();
      res.json(websites);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch websites" });
    }
  });

  app.post("/api/seo/websites", requireAdmin, async (req, res) => {
    try {
      const { url, displayName, industry, targetKeywords, priority } = req.body;
      
      if (!url || !displayName) {
        return res.status(400).json({ error: "URL and display name are required" });
      }

      const website = await storage.createSeoWebsite({
        url,
        displayName,
        industry: industry || null,
        targetKeywords: targetKeywords || [],
        priority: priority || 1,
        status: 'active',
      });
      
      res.json(website);
    } catch (error) {
      res.status(500).json({ error: "Failed to create website" });
    }
  });

  app.patch("/api/seo/websites/:id", requireAdmin, async (req, res) => {
    try {
      const website = await storage.updateSeoWebsite(req.params.id, req.body);
      if (!website) {
        return res.status(404).json({ error: "Website not found" });
      }
      res.json(website);
    } catch (error) {
      res.status(500).json({ error: "Failed to update website" });
    }
  });

  app.delete("/api/seo/websites/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteSeoWebsite(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete website" });
    }
  });

  app.post("/api/seo/websites/:id/run", requireAdmin, async (req, res) => {
    try {
      const { seoEngine } = await import("./seoEngine");
      const result = await seoEngine.runWebsiteSeo(req.params.id);
      res.json({ 
        success: true, 
        message: `SEO campaign completed for ${result.website.displayName}`,
        strategies: result.strategies.length 
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to run SEO for website" });
    }
  });

  // SEO Blogs API
  app.get("/api/seo/blogs", requireAdmin, async (req, res) => {
    try {
      const blogs = await storage.getSeoBlogs();
      res.json(blogs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blogs" });
    }
  });

  app.get("/api/seo/blogs/:id", requireAdmin, async (req, res) => {
    try {
      const blog = await storage.getSeoBlog(req.params.id);
      if (!blog) {
        return res.status(404).json({ error: "Blog not found" });
      }
      res.json(blog);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog" });
    }
  });

  app.post("/api/seo/blogs", requireAdmin, async (req, res) => {
    try {
      const parsed = insertSeoBlogSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid blog data", details: parsed.error.errors });
      }
      const blog = await storage.createSeoBlog(parsed.data);
      res.status(201).json(blog);
    } catch (error) {
      res.status(500).json({ error: "Failed to create blog" });
    }
  });

  app.patch("/api/seo/blogs/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertSeoBlogSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid blog data", details: parsed.error.errors });
      }
      const blog = await storage.updateSeoBlog(req.params.id, parsed.data);
      if (!blog) {
        return res.status(404).json({ error: "Blog not found" });
      }
      res.json(blog);
    } catch (error) {
      res.status(500).json({ error: "Failed to update blog" });
    }
  });

  app.delete("/api/seo/blogs/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteSeoBlog(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blog" });
    }
  });

  app.post("/api/seo/blogs/:id/publish", requireAdmin, async (req, res) => {
    try {
      const blog = await storage.publishSeoBlog(req.params.id);
      if (!blog) {
        return res.status(404).json({ error: "Blog not found" });
      }
      res.json(blog);
    } catch (error) {
      res.status(500).json({ error: "Failed to publish blog" });
    }
  });

  // Ad Accounts API
  app.get("/api/ads/accounts", requireAdmin, async (req, res) => {
    try {
      const accounts = await storage.getAdAccounts();
      res.json(accounts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ad accounts" });
    }
  });

  app.get("/api/ads/accounts/:id", requireAdmin, async (req, res) => {
    try {
      const account = await storage.getAdAccount(req.params.id);
      if (!account) {
        return res.status(404).json({ error: "Ad account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch ad account" });
    }
  });

  app.post("/api/ads/accounts", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAdAccountSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid ad account data", details: parsed.error.errors });
      }
      const account = await storage.createAdAccount(parsed.data);
      res.status(201).json(account);
    } catch (error) {
      res.status(500).json({ error: "Failed to create ad account" });
    }
  });

  app.patch("/api/ads/accounts/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAdAccountSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid ad account data", details: parsed.error.errors });
      }
      const account = await storage.updateAdAccount(req.params.id, parsed.data);
      if (!account) {
        return res.status(404).json({ error: "Ad account not found" });
      }
      res.json(account);
    } catch (error) {
      res.status(500).json({ error: "Failed to update ad account" });
    }
  });

  app.delete("/api/ads/accounts/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAdAccount(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete ad account" });
    }
  });

  // Ad Campaigns API
  app.get("/api/ads/campaigns", requireAdmin, async (req, res) => {
    try {
      const campaigns = await storage.getAdCampaigns();
      res.json(campaigns);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch campaigns" });
    }
  });

  app.get("/api/ads/campaigns/:id", requireAdmin, async (req, res) => {
    try {
      const campaign = await storage.getAdCampaign(req.params.id);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch campaign" });
    }
  });

  app.post("/api/ads/campaigns", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAdCampaignSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid campaign data", details: parsed.error.errors });
      }
      const campaign = await storage.createAdCampaign(parsed.data);
      res.status(201).json(campaign);
    } catch (error) {
      res.status(500).json({ error: "Failed to create campaign" });
    }
  });

  app.patch("/api/ads/campaigns/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAdCampaignSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid campaign data", details: parsed.error.errors });
      }
      const campaign = await storage.updateAdCampaign(req.params.id, parsed.data);
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ error: "Failed to update campaign" });
    }
  });

  app.delete("/api/ads/campaigns/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAdCampaign(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete campaign" });
    }
  });

  // Ad Campaign Metrics API
  app.get("/api/ads/campaigns/:id/metrics", requireAdmin, async (req, res) => {
    try {
      const metrics = await storage.getAdCampaignMetricsByCampaign(req.params.id);
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch campaign metrics" });
    }
  });

  app.post("/api/ads/campaigns/:id/metrics", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAdCampaignMetricSchema.safeParse({
        ...req.body,
        campaignId: req.params.id,
        date: req.body.date ? new Date(req.body.date) : new Date()
      });
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid metric data", details: parsed.error.errors });
      }
      const metric = await storage.createAdCampaignMetric(parsed.data);
      res.status(201).json(metric);
    } catch (error) {
      res.status(500).json({ error: "Failed to create campaign metric" });
    }
  });

  // Traffic Attraction API - Directory Submissions
  app.get("/api/traffic/directories", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const submissions = await storage.getDirectorySubmissions(websiteId);
      res.json(submissions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch directory submissions" });
    }
  });

  app.post("/api/traffic/directories", requireAdmin, async (req, res) => {
    try {
      const parsed = insertDirectorySubmissionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid directory submission data", details: parsed.error.errors });
      }
      const submission = await storage.createDirectorySubmission(parsed.data);
      res.status(201).json(submission);
    } catch (error) {
      res.status(500).json({ error: "Failed to create directory submission" });
    }
  });

  app.patch("/api/traffic/directories/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertDirectorySubmissionSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid directory submission data", details: parsed.error.errors });
      }
      const submission = await storage.updateDirectorySubmission(req.params.id, parsed.data);
      if (!submission) {
        return res.status(404).json({ error: "Directory submission not found" });
      }
      res.json(submission);
    } catch (error) {
      res.status(500).json({ error: "Failed to update directory submission" });
    }
  });

  app.delete("/api/traffic/directories/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteDirectorySubmission(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete directory submission" });
    }
  });

  // Traffic Attraction API - Social Posts
  app.get("/api/traffic/social-posts", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const posts = await storage.getSocialPosts(websiteId);
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch social posts" });
    }
  });

  app.post("/api/traffic/social-posts", requireAdmin, async (req, res) => {
    try {
      const processedBody = {
        ...req.body,
        scheduledFor: req.body.scheduledFor ? new Date(req.body.scheduledFor) : undefined
      };
      const parsed = insertSocialPostSchema.safeParse(processedBody);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid social post data", details: parsed.error.errors });
      }
      const post = await storage.createSocialPost(parsed.data);
      res.status(201).json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to create social post" });
    }
  });

  app.patch("/api/traffic/social-posts/:id", requireAdmin, async (req, res) => {
    try {
      const processedBody = {
        ...req.body,
        scheduledFor: req.body.scheduledFor ? new Date(req.body.scheduledFor) : undefined,
        postedAt: req.body.postedAt ? new Date(req.body.postedAt) : undefined
      };
      const parsed = insertSocialPostSchema.partial().safeParse(processedBody);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid social post data", details: parsed.error.errors });
      }
      const post = await storage.updateSocialPost(req.params.id, parsed.data);
      if (!post) {
        return res.status(404).json({ error: "Social post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to update social post" });
    }
  });

  app.delete("/api/traffic/social-posts/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteSocialPost(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete social post" });
    }
  });

  // Traffic Attraction API - Backlink Opportunities
  app.get("/api/traffic/backlinks", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const opportunities = await storage.getBacklinkOpportunities(websiteId);
      res.json(opportunities);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch backlink opportunities" });
    }
  });

  app.post("/api/traffic/backlinks", requireAdmin, async (req, res) => {
    try {
      const parsed = insertBacklinkOpportunitySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid backlink opportunity data", details: parsed.error.errors });
      }
      const opportunity = await storage.createBacklinkOpportunity(parsed.data);
      res.status(201).json(opportunity);
    } catch (error) {
      res.status(500).json({ error: "Failed to create backlink opportunity" });
    }
  });

  app.patch("/api/traffic/backlinks/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertBacklinkOpportunitySchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid backlink opportunity data", details: parsed.error.errors });
      }
      const opportunity = await storage.updateBacklinkOpportunity(req.params.id, parsed.data);
      if (!opportunity) {
        return res.status(404).json({ error: "Backlink opportunity not found" });
      }
      res.json(opportunity);
    } catch (error) {
      res.status(500).json({ error: "Failed to update backlink opportunity" });
    }
  });

  app.delete("/api/traffic/backlinks/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteBacklinkOpportunity(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete backlink opportunity" });
    }
  });

  // Traffic Attraction API - Free Listings
  app.get("/api/traffic/free-listings", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const listings = await storage.getFreeListings(websiteId);
      res.json(listings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch free listings" });
    }
  });

  app.post("/api/traffic/free-listings", requireAdmin, async (req, res) => {
    try {
      const processedBody = {
        ...req.body,
        expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined
      };
      const parsed = insertFreeListingSchema.safeParse(processedBody);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid free listing data", details: parsed.error.errors });
      }
      const listing = await storage.createFreeListing(parsed.data);
      res.status(201).json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to create free listing" });
    }
  });

  app.patch("/api/traffic/free-listings/:id", requireAdmin, async (req, res) => {
    try {
      const processedBody = {
        ...req.body,
        expiresAt: req.body.expiresAt ? new Date(req.body.expiresAt) : undefined
      };
      const parsed = insertFreeListingSchema.partial().safeParse(processedBody);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid free listing data", details: parsed.error.errors });
      }
      const listing = await storage.updateFreeListing(req.params.id, parsed.data);
      if (!listing) {
        return res.status(404).json({ error: "Free listing not found" });
      }
      res.json(listing);
    } catch (error) {
      res.status(500).json({ error: "Failed to update free listing" });
    }
  });

  app.delete("/api/traffic/free-listings/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteFreeListing(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete free listing" });
    }
  });

  // Traffic Attraction API - Traffic Channels
  app.get("/api/traffic/channels", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const channels = await storage.getTrafficChannels(websiteId);
      res.json(channels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch traffic channels" });
    }
  });

  app.post("/api/traffic/channels", requireAdmin, async (req, res) => {
    try {
      const parsed = insertTrafficChannelSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid traffic channel data", details: parsed.error.errors });
      }
      const channel = await storage.createTrafficChannel(parsed.data);
      res.status(201).json(channel);
    } catch (error) {
      res.status(500).json({ error: "Failed to create traffic channel" });
    }
  });

  app.patch("/api/traffic/channels/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertTrafficChannelSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid traffic channel data", details: parsed.error.errors });
      }
      const channel = await storage.updateTrafficChannel(req.params.id, parsed.data);
      if (!channel) {
        return res.status(404).json({ error: "Traffic channel not found" });
      }
      res.json(channel);
    } catch (error) {
      res.status(500).json({ error: "Failed to update traffic channel" });
    }
  });

  // Traffic Content Auto-Generation
  app.post("/api/traffic/generate", requireAdmin, async (req, res) => {
    try {
      const results: {
        blog?: any;
        socialPosts: any[];
        backlinks: any[];
      } = {
        socialPosts: [],
        backlinks: []
      };

      // Generate SEO blog post
      const blogTopics = [
        "Top 10 Airport Transfer Tips for London Visitors",
        "Why Heathrow Airport Transfers Save You Time and Money",
        "A Complete Guide to Gatwick Airport Transportation",
        "London Airport Transfers: What First-Time Visitors Need to Know",
        "Executive Airport Transfers: The Business Traveler's Choice",
        "Family-Friendly Airport Transfer Services in London",
        "How to Choose the Best Airport Transfer Service",
        "Stansted Airport: Your Complete Transfer Guide",
        "Luton Airport Transfers Made Simple",
        "The Ultimate London City Airport Travel Guide"
      ];
      
      const randomTopic = blogTopics[Math.floor(Math.random() * blogTopics.length)];
      const blogSlug = randomTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      
      const blogContent = `
# ${randomTopic}

When it comes to traveling to and from London's airports, having a reliable transfer service makes all the difference. Whether you're arriving at Heathrow, Gatwick, Stansted, Luton, or London City Airport, professional transfer services ensure a smooth start or end to your journey.

## Why Choose Professional Airport Transfers?

**Reliability**: Our drivers track your flight in real-time, ensuring they're ready when you land, even if your flight is delayed.

**Comfort**: Travel in style with clean, modern vehicles suited to your needs - from executive saloons to spacious MPVs for families.

**Fixed Prices**: No surprises or surge pricing. Know exactly what you'll pay before you book.

**Door-to-Door Service**: We pick you up from the terminal and drop you directly at your destination.

## Booking Tips

1. **Book in advance** - Secure your preferred vehicle and guarantee availability
2. **Share your flight details** - We'll monitor your flight for any changes
3. **Specify your needs** - Extra luggage? Child seats? Let us know when booking
4. **Have your pickup point ready** - Know which terminal you'll arrive at

## Our Service Areas

We cover all major London airports and destinations throughout the UK. From quick transfers into central London to long-distance journeys to other cities, our professional drivers are ready to serve you.

Ready to book your next airport transfer? Contact us today for a free quote!
      `.trim();

      results.blog = await storage.createSeoBlog({
        title: randomTopic,
        slug: blogSlug,
        content: blogContent,
        excerpt: `Expert tips and guidance on ${randomTopic.toLowerCase()}. Book your reliable London airport transfer today.`,
        category: 'transport',
        tags: ['airport', 'transfer', 'london', 'travel', 'tips'],
        metaTitle: randomTopic,
        metaDescription: `${randomTopic}. Professional airport transfer services across London. Book online for the best rates.`,
        status: 'draft'
      });

      // Generate social media posts for different platforms
      const socialTemplates = [
        { platform: 'facebook', content: `✈️ Traveling to London? Book your airport transfer now and enjoy stress-free travel! 🚗\n\nFrom Heathrow to central London in comfort. Fixed prices, meet & greet service, flight tracking included.\n\n#LondonTravel #AirportTransfer #HeathrowAirport`, hashtags: ['LondonTravel', 'AirportTransfer', 'HeathrowAirport'] },
        { platform: 'twitter', content: `Heading to London? ✈️ Skip the queues and book a private airport transfer. Fixed prices, professional drivers. Book now! 🚗 #AirportTransfer #London`, hashtags: ['AirportTransfer', 'London'] },
        { platform: 'linkedin', content: `Business travelers: First impressions matter. Arrive at your London meetings refreshed and on time with our executive airport transfer service.\n\nProfessional drivers, premium vehicles, and flight tracking included. The smart choice for business travel.`, hashtags: ['BusinessTravel', 'ExecutiveTransfer'] },
        { platform: 'instagram', content: `Your London adventure starts here! 🇬🇧✨\n\nBook your airport transfer and travel in style from any London airport.\n\n📍 Heathrow, Gatwick, Stansted, Luton & City Airport\n🚗 Premium vehicles\n💼 Professional service\n\n#London #Travel #AirportTransfer #LuxuryTravel`, hashtags: ['London', 'Travel', 'AirportTransfer', 'LuxuryTravel'] }
      ];

      for (const template of socialTemplates) {
        const post = await storage.createSocialPost({
          platform: template.platform,
          content: template.content,
          hashtags: template.hashtags,
          status: 'draft'
        });
        results.socialPosts.push(post);
      }

      // Generate backlink opportunities
      const backlinkTargets = [
        { domain: 'tripadvisor.co.uk', url: 'https://www.tripadvisor.co.uk/Tourism-g186338-London_England-Vacations.html', da: 94 },
        { domain: 'visitlondon.com', url: 'https://www.visitlondon.com/traveller-information/getting-to-london', da: 78 },
        { domain: 'timeout.com', url: 'https://www.timeout.com/london/travel', da: 82 }
      ];

      for (const target of backlinkTargets) {
        const backlink = await storage.createBacklinkOpportunity({
          targetDomain: target.domain,
          targetUrl: target.url,
          domainAuthority: target.da,
          outreachStatus: 'identified'
        });
        results.backlinks.push(backlink);
      }

      res.json({
        success: true,
        message: "Traffic content generated successfully",
        generated: {
          blog: results.blog ? 1 : 0,
          socialPosts: results.socialPosts.length,
          backlinks: results.backlinks.length
        },
        data: results
      });
    } catch (error) {
      console.error("Traffic generation error:", error);
      res.status(500).json({ error: "Failed to generate traffic content" });
    }
  });

  // AI Content Variants API
  app.get("/api/ai/variants", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const variants = await storage.getAiContentVariants(websiteId);
      res.json(variants);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI content variants" });
    }
  });

  app.post("/api/ai/variants", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAiContentVariantSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid variant data", details: parsed.error.errors });
      }
      const variant = await storage.createAiContentVariant(parsed.data);
      res.status(201).json(variant);
    } catch (error) {
      res.status(500).json({ error: "Failed to create AI content variant" });
    }
  });

  app.patch("/api/ai/variants/:id", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAiContentVariantSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid variant data", details: parsed.error.errors });
      }
      const variant = await storage.updateAiContentVariant(req.params.id, parsed.data);
      if (!variant) {
        return res.status(404).json({ error: "Variant not found" });
      }
      res.json(variant);
    } catch (error) {
      res.status(500).json({ error: "Failed to update AI content variant" });
    }
  });

  app.delete("/api/ai/variants/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAiContentVariant(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete AI content variant" });
    }
  });

  // AI Optimization Runs API
  app.get("/api/ai/optimization-runs", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const runs = await storage.getAiOptimizationRuns(websiteId);
      res.json(runs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch optimization runs" });
    }
  });

  app.post("/api/ai/optimize", requireAdmin, async (req, res) => {
    try {
      const { websiteId, runType, contentType } = req.body;
      
      const run = await storage.createAiOptimizationRun({
        websiteId,
        runType: runType || 'content_generation',
        status: 'running',
        contentType
      });

      try {
        const result = await AIEngine.analyzeAndOptimize(websiteId);
        
        res.json({ success: true, runId: result.runId, result });
      } catch (aiError: any) {
        await storage.updateAiOptimizationRun(run.id, {
          status: 'failed',
          completedAt: new Date(),
          errorMessage: aiError.message
        });
        throw aiError;
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to run optimization" });
    }
  });

  // Sector Profiles API
  app.get("/api/ai/sectors", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const profiles = await storage.getSectorProfiles(websiteId);
      res.json(profiles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sector profiles" });
    }
  });

  app.post("/api/ai/sectors", requireAdmin, async (req, res) => {
    try {
      const parsed = insertSectorProfileSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid sector profile data", details: parsed.error.errors });
      }
      const profile = await storage.createSectorProfile(parsed.data);
      res.status(201).json(profile);
    } catch (error) {
      res.status(500).json({ error: "Failed to create sector profile" });
    }
  });

  app.post("/api/ai/sectors/analyze", requireAdmin, async (req, res) => {
    try {
      const { websiteId, websiteUrl } = req.body;
      if (!websiteId || !websiteUrl) {
        return res.status(400).json({ error: "Website ID and URL are required" });
      }

      const profile = await AIEngine.analyzeSectorForWebsite(websiteId, websiteUrl);
      res.json(profile);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to analyze sector" });
    }
  });

  // AI Generated Images API
  app.get("/api/ai/images", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const images = await storage.getAiGeneratedImages(websiteId);
      res.json(images);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI generated images" });
    }
  });

  app.post("/api/ai/images/generate", requireAdmin, async (req, res) => {
    try {
      const { websiteId, prompt, size, style, purpose, platform } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const result = await AIEngine.generateImage(websiteId, prompt, purpose || 'marketing', platform);
      
      if (!result.success) {
        return res.status(500).json({ error: result.error || "Failed to generate image" });
      }

      res.status(201).json({ 
        success: true, 
        imageId: result.content?.imageId,
        imageUrl: result.content?.imageUrl,
        prompt: result.content?.prompt
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate image" });
    }
  });

  app.delete("/api/ai/images/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteAiGeneratedImage(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete AI generated image" });
    }
  });

  // AI Budget Settings API
  app.get("/api/ai/budget", requireAdmin, async (req, res) => {
    try {
      const websiteId = req.query.websiteId as string | undefined;
      const settings = await storage.getAiBudgetSettings(websiteId);
      res.json(settings || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch AI budget settings" });
    }
  });

  app.post("/api/ai/budget", requireAdmin, async (req, res) => {
    try {
      const parsed = insertAiBudgetSettingsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid budget settings data", details: parsed.error.errors });
      }
      
      const existingSettings = await storage.getAiBudgetSettings(parsed.data.websiteId || undefined);
      
      if (existingSettings) {
        const updated = await storage.updateAiBudgetSettings(existingSettings.id, parsed.data);
        return res.json(updated);
      }
      
      const settings = await storage.createAiBudgetSettings(parsed.data);
      res.status(201).json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to save AI budget settings" });
    }
  });

  // AI Campaign Generation API
  app.post("/api/ai/generate-campaign", requireAdmin, async (req, res) => {
    try {
      const { websiteId, websiteUrl, sector, keywords, platforms } = req.body;
      
      if (!websiteId) {
        return res.status(400).json({ error: "Website ID is required" });
      }

      const results: {
        blog?: any;
        adCopy: any[];
        socialPosts: any[];
        sectorProfile?: any;
      } = {
        adCopy: [],
        socialPosts: []
      };

      const website = await storage.getSeoWebsite(websiteId);
      const url = websiteUrl || website?.url || '';
      const targetSector = sector || website?.industry || 'general';
      const targetKeywords = keywords || website?.targetKeywords || [];

      if (url && !sector) {
        try {
          results.sectorProfile = await AIEngine.analyzeSectorForWebsite(websiteId, url);
        } catch (e) {
          console.warn("Sector analysis failed:", e);
        }
      }

      const blogResult = await AIEngine.generateBlogPost(websiteId, targetSector, targetKeywords, url);
      if (blogResult.success) {
        results.blog = blogResult.content;
      }

      const adPlatforms = platforms || ['google_ads', 'facebook'];
      for (const platform of adPlatforms) {
        const adResult = await AIEngine.generateAdCopy(websiteId, platform, targetSector, targetKeywords, url);
        if (adResult.success) {
          results.adCopy.push({ platform, content: adResult.content });
        }
      }

      const socialPlatforms = ['twitter', 'linkedin', 'instagram'];
      for (const platform of socialPlatforms) {
        const socialResult = await AIEngine.generateSocialPost(websiteId, platform, targetSector);
        if (socialResult.success) {
          results.socialPosts.push({ platform, content: socialResult.content });
        }
      }

      res.json({
        success: true,
        message: "Campaign content generated successfully",
        generated: {
          blog: results.blog ? 1 : 0,
          adCopy: results.adCopy.length,
          socialPosts: results.socialPosts.length,
          sectorProfile: results.sectorProfile ? 1 : 0
        },
        data: results
      });
    } catch (error: any) {
      console.error("Campaign generation error:", error);
      res.status(500).json({ error: error.message || "Failed to generate campaign content" });
    }
  });

  // ============================================
  // FREE CONTENT GENERATION (NO API CHARGES)
  // ============================================

  // Generate FREE blog post from templates
  app.post("/api/free/generate-blog", requireAdmin, async (req, res) => {
    try {
      const { websiteId } = req.body;
      const result = await FreeContentEngine.generateBlogPost(websiteId);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate blog" });
    }
  });

  // Generate FREE social posts from templates
  app.post("/api/free/generate-social", requireAdmin, async (req, res) => {
    try {
      const { websiteId, platforms } = req.body;
      const result = await FreeContentEngine.generateSocialPosts(websiteId, platforms);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate social posts" });
    }
  });

  // Generate FREE ad copy from templates
  app.post("/api/free/generate-ads", requireAdmin, async (req, res) => {
    try {
      const { websiteId, platforms } = req.body;
      const result = await FreeContentEngine.generateAdCopy(websiteId, platforms);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate ads" });
    }
  });

  // Generate FREE full content package (blog + social + ads)
  app.post("/api/free/generate-all", requireAdmin, async (req, res) => {
    try {
      const { websiteId } = req.body;
      const result = await FreeContentEngine.generateFullContentPackage(websiteId);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate content package" });
    }
  });

  // Run FREE rule-based optimization
  app.post("/api/free/optimize", requireAdmin, async (req, res) => {
    try {
      const result = await FreeContentEngine.runOptimization();
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to run optimization" });
    }
  });

  return httpServer;
}
