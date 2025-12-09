import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default('user'),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const drivers = pgTable("drivers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  licenseNumber: text("license_number").notNull(),
  vehicleType: text("vehicle_type").notNull(),
  vehiclePlate: text("vehicle_plate").notNull(),
  status: text("status").notNull().default('available'),
  rating: decimal("rating", { precision: 3, scale: 2 }).default('5.00'),
  totalTrips: integer("total_trips").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDriverSchema = createInsertSchema(drivers).omit({
  id: true,
  createdAt: true,
  rating: true,
  totalTrips: true,
});
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof drivers.$inferSelect;

export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingRef: text("booking_ref").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone").notNull(),
  pickupAddress: text("pickup_address").notNull(),
  dropoffAddress: text("dropoff_address").notNull(),
  pickupDate: timestamp("pickup_date").notNull(),
  flightNumber: text("flight_number"),
  vehicleType: text("vehicle_type").notNull(),
  passengers: integer("passengers").notNull().default(1),
  luggage: integer("luggage").default(0),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default('GBP'),
  status: text("status").notNull().default('pending'),
  driverId: varchar("driver_id").references(() => drivers.id),
  notes: text("notes"),
  promoCode: text("promo_code"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  bookingRef: true,
  createdAt: true,
  updatedAt: true,
  driverId: true,
  status: true,
});
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;

export const contactMessages = pgTable("contact_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  subject: text("subject").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default('unread'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertContactMessageSchema = createInsertSchema(contactMessages).omit({
  id: true,
  status: true,
  createdAt: true,
});
export type InsertContactMessage = z.infer<typeof insertContactMessageSchema>;
export type ContactMessage = typeof contactMessages.$inferSelect;

// Pricing Tables

export const mileageRates = pgTable("mileage_rates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  ratePerMile: decimal("rate_per_mile", { precision: 10, scale: 2 }).notNull(),
  minimumFare: decimal("minimum_fare", { precision: 10, scale: 2 }).notNull().default('10.00'),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertMileageRateSchema = createInsertSchema(mileageRates).omit({
  id: true,
  createdAt: true,
});
export type InsertMileageRate = z.infer<typeof insertMileageRateSchema>;
export type MileageRate = typeof mileageRates.$inferSelect;

export const postcodeZones = pgTable("postcode_zones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  zoneName: text("zone_name").notNull(),
  postcodePrefix: text("postcode_prefix").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPostcodeZoneSchema = createInsertSchema(postcodeZones).omit({
  id: true,
  createdAt: true,
});
export type InsertPostcodeZone = z.infer<typeof insertPostcodeZoneSchema>;
export type PostcodeZone = typeof postcodeZones.$inferSelect;

export const postcodePrices = pgTable("postcode_prices", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromZoneId: varchar("from_zone_id").references(() => postcodeZones.id).notNull(),
  toZoneId: varchar("to_zone_id").references(() => postcodeZones.id).notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPostcodePriceSchema = createInsertSchema(postcodePrices).omit({
  id: true,
  createdAt: true,
});
export type InsertPostcodePrice = z.infer<typeof insertPostcodePriceSchema>;
export type PostcodePrice = typeof postcodePrices.$inferSelect;

export const vehicleTypes = pgTable("vehicle_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description"),
  maxPassengers: integer("max_passengers").notNull(),
  maxLuggage: integer("max_luggage").notNull(),
  basePrice: decimal("base_price", { precision: 10, scale: 2 }).notNull(),
  pricePerMile: decimal("price_per_mile", { precision: 10, scale: 2 }).notNull(),
  perPassengerSurcharge: decimal("per_passenger_surcharge", { precision: 10, scale: 2 }).default('0.00'),
  perLuggageSurcharge: decimal("per_luggage_surcharge", { precision: 10, scale: 2 }).default('0.00'),
  isActive: boolean("is_active").notNull().default(true),
  sortOrder: integer("sort_order").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVehicleTypeSchema = createInsertSchema(vehicleTypes).omit({
  id: true,
  createdAt: true,
});
export type InsertVehicleType = z.infer<typeof insertVehicleTypeSchema>;
export type VehicleType = typeof vehicleTypes.$inferSelect;

export const promotions = pgTable("promotions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  description: text("description"),
  discountType: text("discount_type").notNull(),
  discountValue: decimal("discount_value", { precision: 10, scale: 2 }).notNull(),
  minBookingAmount: decimal("min_booking_amount", { precision: 10, scale: 2 }).default('0.00'),
  maxUses: integer("max_uses"),
  usedCount: integer("used_count").default(0),
  validFrom: timestamp("valid_from"),
  validTo: timestamp("valid_to"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPromotionSchema = createInsertSchema(promotions).omit({
  id: true,
  usedCount: true,
  createdAt: true,
});
export type InsertPromotion = z.infer<typeof insertPromotionSchema>;
export type Promotion = typeof promotions.$inferSelect;
