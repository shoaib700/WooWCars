import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, decimal, uniqueIndex } from "drizzle-orm/pg-core";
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
  viaAddresses: text("via_addresses").array(),
  pickupDate: timestamp("pickup_date").notNull(),
  flightNumber: text("flight_number"),
  vehicleType: text("vehicle_type").notNull(),
  passengers: integer("passengers").notNull().default(1),
  luggage: integer("luggage").default(0),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  parkingFee: decimal("parking_fee", { precision: 10, scale: 2 }).default('0.00'),
  waitCharge: decimal("wait_charge", { precision: 10, scale: 2 }).default('0.00'),
  extras: decimal("extras", { precision: 10, scale: 2 }).default('0.00'),
  currency: text("currency").notNull().default('GBP'),
  status: text("status").notNull().default('pending'),
  driverId: varchar("driver_id").references(() => drivers.id),
  assignedVehicleId: varchar("assigned_vehicle_id").references(() => vehicles.id),
  notes: text("notes"),
  jobComments: text("job_comments"),
  promoCode: text("promo_code"),
  isReturn: boolean("is_return").default(false),
  waitAndReturn: boolean("wait_and_return").default(false),
  returnDate: timestamp("return_date"),
  returnPrice: decimal("return_price", { precision: 10, scale: 2 }),
  verificationCode: text("verification_code"),
  paymentStatus: text("payment_status").default('pending'),
  paymentLink: text("payment_link"),
  stripeSessionId: text("stripe_session_id"),
  dispatchedAt: timestamp("dispatched_at"),
  holdReason: text("hold_reason"),
  originalPickupDate: timestamp("original_pickup_date"),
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
  verificationCode: true,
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

// Vehicles table (actual vehicles, separate from vehicleTypes which are pricing categories)
export const vehicles = pgTable("vehicles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  driverId: varchar("driver_id").references(() => drivers.id),
  make: text("make").notNull(),
  model: text("model").notNull(),
  year: integer("year"),
  registrationNumber: text("registration_number").notNull().unique(),
  color: text("color"),
  vehicleTypeId: varchar("vehicle_type_id").references(() => vehicleTypes.id),
  status: text("status").notNull().default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVehicleSchema = createInsertSchema(vehicles).omit({
  id: true,
  createdAt: true,
});
export type InsertVehicle = z.infer<typeof insertVehicleSchema>;
export type Vehicle = typeof vehicles.$inferSelect;

// Driver Documents table
export const driverDocuments = pgTable("driver_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  driverId: varchar("driver_id").references(() => drivers.id).notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name"),
  fileUrl: text("file_url"),
  expiryDate: timestamp("expiry_date"),
  status: text("status").notNull().default('pending'),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  verifiedBy: varchar("verified_by"),
  verifiedAt: timestamp("verified_at"),
}, (table) => [
  uniqueIndex("driver_document_type_idx").on(table.driverId, table.documentType)
]);

export const insertDriverDocumentSchema = createInsertSchema(driverDocuments).omit({
  id: true,
  uploadedAt: true,
  verifiedBy: true,
  verifiedAt: true,
});
export type InsertDriverDocument = z.infer<typeof insertDriverDocumentSchema>;
export type DriverDocument = typeof driverDocuments.$inferSelect;

// Vehicle Documents table
export const vehicleDocuments = pgTable("vehicle_documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vehicleId: varchar("vehicle_id").references(() => vehicles.id).notNull(),
  documentType: text("document_type").notNull(),
  fileName: text("file_name"),
  fileUrl: text("file_url"),
  expiryDate: timestamp("expiry_date"),
  status: text("status").notNull().default('pending'),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
  verifiedBy: varchar("verified_by"),
  verifiedAt: timestamp("verified_at"),
}, (table) => [
  uniqueIndex("vehicle_document_type_idx").on(table.vehicleId, table.documentType)
]);

export const insertVehicleDocumentSchema = createInsertSchema(vehicleDocuments).omit({
  id: true,
  uploadedAt: true,
  verifiedBy: true,
  verifiedAt: true,
});
export type InsertVehicleDocument = z.infer<typeof insertVehicleDocumentSchema>;
export type VehicleDocument = typeof vehicleDocuments.$inferSelect;

// Document type constants for TFL compliance
export const DRIVER_DOCUMENT_TYPES = [
  'private_hire_license',
  'dbs_certificate',
  'medical_certificate',
  'right_to_work',
  'proof_of_address',
  'profile_photo'
] as const;

export const VEHICLE_DOCUMENT_TYPES = [
  'vehicle_insurance',
  'mot_certificate',
  'v5c_logbook',
  'phv_license'
] as const;

export const DOCUMENT_STATUS = ['pending', 'uploaded', 'verified', 'rejected', 'expired'] as const;

// Zod schemas for document type validation
export const driverDocumentTypeSchema = z.enum(DRIVER_DOCUMENT_TYPES);
export const vehicleDocumentTypeSchema = z.enum(VEHICLE_DOCUMENT_TYPES);
export const documentStatusSchema = z.enum(DOCUMENT_STATUS);

// SEO Engine Tables
export const SEO_TASK_TYPES = [
  'sitemap_generation',
  'meta_tag_optimization',
  'schema_markup',
  'keyword_tracking',
  'content_generation',
  'social_post_draft',
  'analytics_sync',
  'backlink_check',
  'page_speed_check'
] as const;

export const SEO_TASK_STATUS = ['active', 'paused', 'running', 'completed', 'failed'] as const;

export const seoTasks = pgTable("seo_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskType: text("task_type").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  status: text("status").notNull().default('active'),
  lastRun: timestamp("last_run"),
  nextRun: timestamp("next_run"),
  runIntervalMinutes: integer("run_interval_minutes").default(60),
  successCount: integer("success_count").default(0),
  failureCount: integer("failure_count").default(0),
  config: text("config"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSeoTaskSchema = createInsertSchema(seoTasks).omit({
  id: true,
  createdAt: true,
  lastRun: true,
  successCount: true,
  failureCount: true,
});
export type InsertSeoTask = z.infer<typeof insertSeoTaskSchema>;
export type SeoTask = typeof seoTasks.$inferSelect;

export const seoActivityLogs = pgTable("seo_activity_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => seoTasks.id),
  taskType: text("task_type").notNull(),
  action: text("action").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default('success'),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSeoActivityLogSchema = createInsertSchema(seoActivityLogs).omit({
  id: true,
  createdAt: true,
});
export type InsertSeoActivityLog = z.infer<typeof insertSeoActivityLogSchema>;
export type SeoActivityLog = typeof seoActivityLogs.$inferSelect;

export const seoAssets = pgTable("seo_assets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  assetType: text("asset_type").notNull(),
  name: text("name").notNull(),
  content: text("content"),
  status: text("status").notNull().default('draft'),
  isDeployed: boolean("is_deployed").default(false),
  deployedAt: timestamp("deployed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSeoAssetSchema = createInsertSchema(seoAssets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  deployedAt: true,
});
export type InsertSeoAsset = z.infer<typeof insertSeoAssetSchema>;
export type SeoAsset = typeof seoAssets.$inferSelect;

export const seoMetrics = pgTable("seo_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  metricType: text("metric_type").notNull(),
  value: text("value").notNull(),
  previousValue: text("previous_value"),
  changePercent: decimal("change_percent", { precision: 5, scale: 2 }),
  recordedAt: timestamp("recorded_at").defaultNow(),
});

export const insertSeoMetricSchema = createInsertSchema(seoMetrics).omit({
  id: true,
  recordedAt: true,
});
export type InsertSeoMetric = z.infer<typeof insertSeoMetricSchema>;
export type SeoMetric = typeof seoMetrics.$inferSelect;

export const seoTaskTypeSchema = z.enum(SEO_TASK_TYPES);
export const seoTaskStatusSchema = z.enum(SEO_TASK_STATUS);

// SEO Websites table - for managing multiple websites to promote
export const seoWebsites = pgTable("seo_websites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  displayName: text("display_name").notNull(),
  industry: text("industry"),
  targetKeywords: text("target_keywords").array(),
  priority: integer("priority").default(1),
  status: text("status").notNull().default('active'),
  lastRunAt: timestamp("last_run_at"),
  totalTasks: integer("total_tasks").default(0),
  successfulTasks: integer("successful_tasks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSeoWebsiteSchema = createInsertSchema(seoWebsites).omit({
  id: true,
  createdAt: true,
  lastRunAt: true,
  totalTasks: true,
  successfulTasks: true,
});
export type InsertSeoWebsite = z.infer<typeof insertSeoWebsiteSchema>;
export type SeoWebsite = typeof seoWebsites.$inferSelect;

// SEO Strategies - best practices for each website
export const SEO_STRATEGIES = [
  'keyword_optimization',
  'content_marketing',
  'backlink_building',
  'social_promotion',
  'directory_submission',
  'technical_audit',
  'local_seo',
  'competitor_analysis'
] as const;

export const seoStrategySchema = z.enum(SEO_STRATEGIES);

// SEO Blogs - Auto-generated blog posts
export const seoBlogs = pgTable("seo_blogs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  category: text("category"),
  tags: text("tags").array(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  status: text("status").notNull().default('draft'),
  isPublished: boolean("is_published").default(false),
  publishedAt: timestamp("published_at"),
  views: integer("views").default(0),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertSeoBlogSchema = createInsertSchema(seoBlogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publishedAt: true,
  views: true,
});
export type InsertSeoBlog = z.infer<typeof insertSeoBlogSchema>;
export type SeoBlog = typeof seoBlogs.$inferSelect;

// Ad Accounts - For managing advertising platform accounts
export const adAccounts = pgTable("ad_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(),
  accountName: text("account_name").notNull(),
  accountId: text("account_id"),
  status: text("status").notNull().default('pending'),
  isConnected: boolean("is_connected").default(false),
  lastSyncAt: timestamp("last_sync_at"),
  totalSpent: decimal("total_spent", { precision: 10, scale: 2 }).default('0.00'),
  totalImpressions: integer("total_impressions").default(0),
  totalClicks: integer("total_clicks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdAccountSchema = createInsertSchema(adAccounts).omit({
  id: true,
  createdAt: true,
  lastSyncAt: true,
  totalSpent: true,
  totalImpressions: true,
  totalClicks: true,
});
export type InsertAdAccount = z.infer<typeof insertAdAccountSchema>;
export type AdAccount = typeof adAccounts.$inferSelect;

// Ad Campaigns - Individual advertising campaigns
export const adCampaigns = pgTable("ad_campaigns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").references(() => adAccounts.id),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  name: text("name").notNull(),
  type: text("type").notNull(),
  budget: decimal("budget", { precision: 10, scale: 2 }).default('0.00'),
  dailyBudget: decimal("daily_budget", { precision: 10, scale: 2 }).default('0.00'),
  targetAudience: text("target_audience"),
  keywords: text("keywords").array(),
  status: text("status").notNull().default('draft'),
  isAuto: boolean("is_auto").default(false),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdCampaignSchema = createInsertSchema(adCampaigns).omit({
  id: true,
  createdAt: true,
});
export type InsertAdCampaign = z.infer<typeof insertAdCampaignSchema>;
export type AdCampaign = typeof adCampaigns.$inferSelect;

// Ad Campaign Metrics - Performance data for campaigns
export const adCampaignMetrics = pgTable("ad_campaign_metrics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  campaignId: varchar("campaign_id").references(() => adCampaigns.id),
  date: timestamp("date").notNull(),
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  spent: decimal("spent", { precision: 10, scale: 2 }).default('0.00'),
  ctr: decimal("ctr", { precision: 5, scale: 2 }).default('0.00'),
  cpc: decimal("cpc", { precision: 10, scale: 2 }).default('0.00'),
  roas: decimal("roas", { precision: 5, scale: 2 }).default('0.00'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdCampaignMetricSchema = createInsertSchema(adCampaignMetrics).omit({
  id: true,
  createdAt: true,
});
export type InsertAdCampaignMetric = z.infer<typeof insertAdCampaignMetricSchema>;
export type AdCampaignMetric = typeof adCampaignMetrics.$inferSelect;

// Ad Platforms supported
export const AD_PLATFORMS = [
  'google_ads',
  'facebook_ads',
  'linkedin_ads',
  'twitter_ads',
  'bing_ads',
  'free_directories',
  'local_listings'
] as const;

export const adPlatformSchema = z.enum(AD_PLATFORMS);

// Campaign Types
export const CAMPAIGN_TYPES = [
  'search',
  'display',
  'social',
  'video',
  'local',
  'retargeting',
  'free_listing'
] as const;

export const campaignTypeSchema = z.enum(CAMPAIGN_TYPES);

// Directory Submissions - For local SEO and business directory listings
export const directorySubmissions = pgTable("directory_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  directoryName: text("directory_name").notNull(),
  directoryUrl: text("directory_url").notNull(),
  category: text("category"),
  submissionStatus: text("submission_status").notNull().default('pending'),
  listingUrl: text("listing_url"),
  submittedAt: timestamp("submitted_at"),
  approvedAt: timestamp("approved_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDirectorySubmissionSchema = createInsertSchema(directorySubmissions).omit({
  id: true,
  createdAt: true,
  submittedAt: true,
  approvedAt: true,
});
export type InsertDirectorySubmission = z.infer<typeof insertDirectorySubmissionSchema>;
export type DirectorySubmission = typeof directorySubmissions.$inferSelect;

// Social Media Posts - Auto-generated social content
export const socialPosts = pgTable("social_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  platform: text("platform").notNull(),
  content: text("content").notNull(),
  hashtags: text("hashtags").array(),
  imageUrl: text("image_url"),
  scheduledFor: timestamp("scheduled_for"),
  postedAt: timestamp("posted_at"),
  status: text("status").notNull().default('draft'),
  engagementClicks: integer("engagement_clicks").default(0),
  engagementLikes: integer("engagement_likes").default(0),
  engagementShares: integer("engagement_shares").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSocialPostSchema = createInsertSchema(socialPosts).omit({
  id: true,
  createdAt: true,
  postedAt: true,
  engagementClicks: true,
  engagementLikes: true,
  engagementShares: true,
});
export type InsertSocialPost = z.infer<typeof insertSocialPostSchema>;
export type SocialPost = typeof socialPosts.$inferSelect;

// Backlink Opportunities - Track link building targets
export const backlinkOpportunities = pgTable("backlink_opportunities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  targetUrl: text("target_url").notNull(),
  targetDomain: text("target_domain").notNull(),
  domainAuthority: integer("domain_authority"),
  contactEmail: text("contact_email"),
  outreachStatus: text("outreach_status").notNull().default('identified'),
  outreachSentAt: timestamp("outreach_sent_at"),
  responseReceivedAt: timestamp("response_received_at"),
  backlinkAcquired: boolean("backlink_acquired").default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBacklinkOpportunitySchema = createInsertSchema(backlinkOpportunities).omit({
  id: true,
  createdAt: true,
  outreachSentAt: true,
  responseReceivedAt: true,
});
export type InsertBacklinkOpportunity = z.infer<typeof insertBacklinkOpportunitySchema>;
export type BacklinkOpportunity = typeof backlinkOpportunities.$inferSelect;

// Free Listing Sites - Track submissions to free classified sites
export const freeListings = pgTable("free_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  siteName: text("site_name").notNull(),
  siteUrl: text("site_url").notNull(),
  listingTitle: text("listing_title").notNull(),
  listingDescription: text("listing_description"),
  category: text("category"),
  status: text("status").notNull().default('pending'),
  listingUrl: text("listing_url"),
  expiresAt: timestamp("expires_at"),
  views: integer("views").default(0),
  clicks: integer("clicks").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertFreeListingSchema = createInsertSchema(freeListings).omit({
  id: true,
  createdAt: true,
  views: true,
  clicks: true,
});
export type InsertFreeListing = z.infer<typeof insertFreeListingSchema>;
export type FreeListing = typeof freeListings.$inferSelect;

// Traffic Channels - Track all traffic sources
export const trafficChannels = pgTable("traffic_channels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  channelType: text("channel_type").notNull(),
  channelName: text("channel_name").notNull(),
  isActive: boolean("is_active").default(true),
  totalVisits: integer("total_visits").default(0),
  totalConversions: integer("total_conversions").default(0),
  costToDate: decimal("cost_to_date", { precision: 10, scale: 2 }).default('0.00'),
  lastActivityAt: timestamp("last_activity_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTrafficChannelSchema = createInsertSchema(trafficChannels).omit({
  id: true,
  createdAt: true,
  totalVisits: true,
  totalConversions: true,
  costToDate: true,
  lastActivityAt: true,
});
export type InsertTrafficChannel = z.infer<typeof insertTrafficChannelSchema>;
export type TrafficChannel = typeof trafficChannels.$inferSelect;

// Traffic channel types
export const TRAFFIC_CHANNEL_TYPES = [
  'organic_search',
  'paid_search',
  'social_organic',
  'social_paid',
  'directory',
  'backlink',
  'email',
  'direct',
  'referral',
  'free_listing'
] as const;

// Social platforms
export const SOCIAL_PLATFORMS = [
  'facebook',
  'twitter',
  'instagram',
  'linkedin',
  'tiktok',
  'youtube',
  'pinterest'
] as const;

// Directory list for auto-submission
export const BUSINESS_DIRECTORIES = [
  { name: 'Google Business Profile', url: 'https://business.google.com', priority: 1 },
  { name: 'Yelp', url: 'https://biz.yelp.com', priority: 1 },
  { name: 'Yell.com', url: 'https://www.yell.com', priority: 2 },
  { name: 'Thomson Local', url: 'https://www.thomsonlocal.com', priority: 2 },
  { name: 'Scoot', url: 'https://www.scoot.co.uk', priority: 3 },
  { name: 'FreeIndex', url: 'https://www.freeindex.co.uk', priority: 2 },
  { name: 'Hotfrog', url: 'https://www.hotfrog.co.uk', priority: 3 },
  { name: 'Cylex UK', url: 'https://www.cylex-uk.co.uk', priority: 3 },
  { name: 'Brown Book', url: 'https://www.brownbook.net', priority: 3 },
  { name: '118 Information', url: 'https://www.118information.co.uk', priority: 3 },
] as const;

// Free listing sites
export const FREE_LISTING_SITES = [
  { name: 'Gumtree', url: 'https://www.gumtree.com', category: 'classified' },
  { name: 'Preloved', url: 'https://www.preloved.co.uk', category: 'classified' },
  { name: 'Facebook Marketplace', url: 'https://www.facebook.com/marketplace', category: 'social' },
  { name: 'Nextdoor', url: 'https://nextdoor.co.uk', category: 'local' },
  { name: 'Bark', url: 'https://www.bark.com', category: 'service' },
  { name: 'Checkatrade', url: 'https://www.checkatrade.com', category: 'service' },
  { name: 'Trustpilot', url: 'https://www.trustpilot.com', category: 'review' },
] as const;

// AI Content Variants - stores different versions of AI-generated content
export const aiContentVariants = pgTable("ai_content_variants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  contentType: text("content_type").notNull(), // blog, ad_copy, social_post, image_prompt
  platform: text("platform"), // google_ads, facebook, linkedin, twitter, instagram
  title: text("title"),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  targetKeywords: text("target_keywords").array(),
  targetSector: text("target_sector"),
  variant: text("variant").default('A'), // A/B testing variant
  status: text("status").default('draft'), // draft, active, paused, retired
  impressions: integer("impressions").default(0),
  clicks: integer("clicks").default(0),
  conversions: integer("conversions").default(0),
  ctr: decimal("ctr", { precision: 5, scale: 4 }).default('0.0000'),
  conversionRate: decimal("conversion_rate", { precision: 5, scale: 4 }).default('0.0000'),
  qualityScore: integer("quality_score").default(0), // 0-100 AI quality assessment
  isWinner: boolean("is_winner").default(false),
  parentVariantId: varchar("parent_variant_id"),
  createdAt: timestamp("created_at").defaultNow(),
  lastTestedAt: timestamp("last_tested_at"),
});

export const insertAiContentVariantSchema = createInsertSchema(aiContentVariants).omit({
  id: true,
  createdAt: true,
  impressions: true,
  clicks: true,
  conversions: true,
  ctr: true,
  conversionRate: true,
  isWinner: true,
  lastTestedAt: true,
});
export type InsertAiContentVariant = z.infer<typeof insertAiContentVariantSchema>;
export type AiContentVariant = typeof aiContentVariants.$inferSelect;

// AI Optimization Runs - logs when AI analyzes and improves content
export const aiOptimizationRuns = pgTable("ai_optimization_runs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  runType: text("run_type").notNull(), // content_generation, performance_analysis, ab_test, self_correction
  status: text("status").default('pending'), // pending, running, completed, failed
  contentType: text("content_type"), // blog, ad, social, image
  variantsAnalyzed: integer("variants_analyzed").default(0),
  variantsCreated: integer("variants_created").default(0),
  variantsRetired: integer("variants_retired").default(0),
  improvements: text("improvements").array(), // list of improvements made
  recommendations: text("recommendations"), // AI recommendations in JSON
  aiModel: text("ai_model").default('gpt-4o'),
  tokensUsed: integer("tokens_used").default(0),
  costEstimate: decimal("cost_estimate", { precision: 10, scale: 4 }).default('0.0000'),
  errorMessage: text("error_message"),
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertAiOptimizationRunSchema = createInsertSchema(aiOptimizationRuns).omit({
  id: true,
  startedAt: true,
  completedAt: true,
  variantsAnalyzed: true,
  variantsCreated: true,
  variantsRetired: true,
  tokensUsed: true,
  costEstimate: true,
  errorMessage: true,
});
export type InsertAiOptimizationRun = z.infer<typeof insertAiOptimizationRunSchema>;
export type AiOptimizationRun = typeof aiOptimizationRuns.$inferSelect;

// Sector Profiles - stores industry/sector intelligence for targeting
export const sectorProfiles = pgTable("sector_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  sectorName: text("sector_name").notNull(), // e.g., "airport transfer", "luxury travel", "business logistics"
  primaryKeywords: text("primary_keywords").array(),
  secondaryKeywords: text("secondary_keywords").array(),
  competitorDomains: text("competitor_domains").array(),
  targetAudience: text("target_audience"), // JSON describing demographics
  painPoints: text("pain_points").array(),
  uniqueSellingPoints: text("unique_selling_points").array(),
  contentAngles: text("content_angles").array(), // suggested blog/ad angles
  bestPerformingTopics: text("best_performing_topics").array(),
  lastAnalyzedAt: timestamp("last_analyzed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSectorProfileSchema = createInsertSchema(sectorProfiles).omit({
  id: true,
  createdAt: true,
  lastAnalyzedAt: true,
});
export type InsertSectorProfile = z.infer<typeof insertSectorProfileSchema>;
export type SectorProfile = typeof sectorProfiles.$inferSelect;

// AI Generated Images
export const aiGeneratedImages = pgTable("ai_generated_images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  prompt: text("prompt").notNull(),
  revisedPrompt: text("revised_prompt"),
  imageUrl: text("image_url").notNull(),
  size: text("size").default('1024x1024'),
  style: text("style").default('natural'), // natural, vivid
  purpose: text("purpose"), // ad, blog_header, social_post, logo
  platform: text("platform"),
  status: text("status").default('active'), // active, archived
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAiGeneratedImageSchema = createInsertSchema(aiGeneratedImages).omit({
  id: true,
  createdAt: true,
  usageCount: true,
});
export type InsertAiGeneratedImage = z.infer<typeof insertAiGeneratedImageSchema>;
export type AiGeneratedImage = typeof aiGeneratedImages.$inferSelect;

// AI Budget & Cost Tracking
export const aiBudgetSettings = pgTable("ai_budget_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  monthlyBudget: decimal("monthly_budget", { precision: 10, scale: 2 }).default('100.00'),
  dailyLimit: decimal("daily_limit", { precision: 10, scale: 2 }).default('10.00'),
  spentThisMonth: decimal("spent_this_month", { precision: 10, scale: 2 }).default('0.00'),
  spentToday: decimal("spent_today", { precision: 10, scale: 2 }).default('0.00'),
  autoGenerateBlogs: boolean("auto_generate_blogs").default(true),
  autoGenerateAds: boolean("auto_generate_ads").default(true),
  autoGenerateSocial: boolean("auto_generate_social").default(true),
  autoGenerateImages: boolean("auto_generate_images").default(true),
  autoOptimize: boolean("auto_optimize").default(true),
  optimizationFrequency: text("optimization_frequency").default('daily'), // hourly, daily, weekly
  lastResetAt: timestamp("last_reset_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAiBudgetSettingsSchema = createInsertSchema(aiBudgetSettings).omit({
  id: true,
  createdAt: true,
  spentThisMonth: true,
  spentToday: true,
  lastResetAt: true,
});
export type InsertAiBudgetSettings = z.infer<typeof insertAiBudgetSettingsSchema>;
export type AiBudgetSettings = typeof aiBudgetSettings.$inferSelect;

// Content types
export const AI_CONTENT_TYPES = [
  'blog',
  'ad_copy',
  'social_post',
  'image_prompt',
  'email',
  'landing_page'
] as const;

// AI Ad platforms (extended list for AI content generation)
export const AI_AD_PLATFORMS = [
  'google_ads',
  'facebook',
  'instagram',
  'linkedin',
  'twitter',
  'tiktok',
  'bing',
  'pinterest'
] as const;

// Business sectors for targeting
export const BUSINESS_SECTORS = [
  'airport_transfer',
  'luxury_travel',
  'corporate_transport',
  'tourism',
  'executive_services',
  'event_transport',
  'wedding_transport',
  'school_runs',
  'medical_transport',
  'courier_logistics'
] as const;

// ============================================
// FREE TEMPLATE-BASED CONTENT SYSTEM (NO API CHARGES)
// ============================================

// Blog Templates - Pre-written blog templates with variable placeholders
export const blogTemplates = pgTable("blog_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  slug: text("slug").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  category: text("category").default('transport'),
  tags: text("tags").array(),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  variables: text("variables").array(), // e.g., {{destination}}, {{airport}}, {{vehicleType}}
  performanceScore: integer("performance_score").default(50),
  usageCount: integer("usage_count").default(0),
  lastUsedAt: timestamp("last_used_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertBlogTemplateSchema = createInsertSchema(blogTemplates).omit({
  id: true,
  createdAt: true,
  usageCount: true,
  lastUsedAt: true,
});
export type InsertBlogTemplate = z.infer<typeof insertBlogTemplateSchema>;
export type BlogTemplate = typeof blogTemplates.$inferSelect;

// Social Post Templates
export const socialTemplates = pgTable("social_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(), // facebook, twitter, linkedin, instagram
  content: text("content").notNull(),
  hashtags: text("hashtags").array(),
  variables: text("variables").array(),
  performanceScore: integer("performance_score").default(50),
  usageCount: integer("usage_count").default(0),
  lastUsedAt: timestamp("last_used_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSocialTemplateSchema = createInsertSchema(socialTemplates).omit({
  id: true,
  createdAt: true,
  usageCount: true,
  lastUsedAt: true,
});
export type InsertSocialTemplate = z.infer<typeof insertSocialTemplateSchema>;
export type SocialTemplate = typeof socialTemplates.$inferSelect;

// Ad Copy Templates
export const adTemplates = pgTable("ad_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  platform: text("platform").notNull(),
  headline: text("headline").notNull(),
  description: text("description").notNull(),
  callToAction: text("call_to_action"),
  variables: text("variables").array(),
  performanceScore: integer("performance_score").default(50),
  usageCount: integer("usage_count").default(0),
  lastUsedAt: timestamp("last_used_at"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAdTemplateSchema = createInsertSchema(adTemplates).omit({
  id: true,
  createdAt: true,
  usageCount: true,
  lastUsedAt: true,
});
export type InsertAdTemplate = z.infer<typeof insertAdTemplateSchema>;
export type AdTemplate = typeof adTemplates.$inferSelect;

// Keyword Library - Substitution values for templates
export const keywordLibrary = pgTable("keyword_library", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  category: text("category").notNull(), // destinations, airports, vehicles, services
  keyword: text("keyword").notNull(),
  variations: text("variations").array(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertKeywordSchema = createInsertSchema(keywordLibrary).omit({
  id: true,
  createdAt: true,
});
export type InsertKeyword = z.infer<typeof insertKeywordSchema>;
export type Keyword = typeof keywordLibrary.$inferSelect;

// Automation Jobs - Track scheduled content generation
export const automationJobs = pgTable("automation_jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  jobType: text("job_type").notNull(), // blog_generation, social_post, ad_creation, directory_submit
  status: text("status").default('pending'), // pending, running, completed, failed
  templateId: varchar("template_id"),
  generatedContentId: varchar("generated_content_id"),
  scheduledFor: timestamp("scheduled_for"),
  executedAt: timestamp("executed_at"),
  result: text("result"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAutomationJobSchema = createInsertSchema(automationJobs).omit({
  id: true,
  createdAt: true,
  executedAt: true,
  result: true,
  errorMessage: true,
});
export type InsertAutomationJob = z.infer<typeof insertAutomationJobSchema>;
export type AutomationJob = typeof automationJobs.$inferSelect;

// Automation Settings
export const automationSettings = pgTable("automation_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  websiteId: varchar("website_id").references(() => seoWebsites.id),
  autoBlogsEnabled: boolean("auto_blogs_enabled").default(true),
  autoSocialEnabled: boolean("auto_social_enabled").default(true),
  autoAdsEnabled: boolean("auto_ads_enabled").default(true),
  autoDirectoryEnabled: boolean("auto_directory_enabled").default(true),
  blogFrequency: text("blog_frequency").default('weekly'), // daily, weekly, monthly
  socialFrequency: text("social_frequency").default('daily'),
  lastBlogGenerated: timestamp("last_blog_generated"),
  lastSocialGenerated: timestamp("last_social_generated"),
  lastAdGenerated: timestamp("last_ad_generated"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAutomationSettingsSchema = createInsertSchema(automationSettings).omit({
  id: true,
  createdAt: true,
  lastBlogGenerated: true,
  lastSocialGenerated: true,
  lastAdGenerated: true,
});
export type InsertAutomationSettings = z.infer<typeof insertAutomationSettingsSchema>;
export type AutomationSettings = typeof automationSettings.$inferSelect;

// Pre-built keyword data for airport transfer sector
export const DEFAULT_KEYWORDS = {
  airports: ['Heathrow', 'Gatwick', 'Stansted', 'Luton', 'London City', 'Southend'],
  destinations: ['Central London', 'Westminster', 'Mayfair', 'Kensington', 'Chelsea', 'Canary Wharf', 'City of London', 'Oxford', 'Cambridge', 'Brighton', 'Birmingham', 'Manchester'],
  vehicles: ['Executive Saloon', 'Mercedes E-Class', 'BMW 5 Series', 'MPV', 'Minibus', 'Luxury SUV', 'VIP Coach'],
  services: ['Airport Transfer', 'Meet & Greet', 'Flight Tracking', 'Door-to-Door', 'Fixed Price', 'Professional Driver', '24/7 Service'],
  benefits: ['No Hidden Charges', 'Free Waiting Time', 'Flight Delay Protection', 'Professional Drivers', 'Clean Vehicles', 'Fixed Prices', 'Easy Booking'],
} as const;
