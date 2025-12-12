import { 
  type User, type InsertUser, users,
  type Driver, type InsertDriver, drivers,
  type Booking, type InsertBooking, bookings,
  type ContactMessage, type InsertContactMessage, contactMessages,
  type MileageRate, type InsertMileageRate, mileageRates,
  type PostcodeZone, type InsertPostcodeZone, postcodeZones,
  type PostcodePrice, type InsertPostcodePrice, postcodePrices,
  type VehicleType, type InsertVehicleType, vehicleTypes,
  type Promotion, type InsertPromotion, promotions,
  type Vehicle, type InsertVehicle, vehicles,
  type DriverDocument, type InsertDriverDocument, driverDocuments,
  type VehicleDocument, type InsertVehicleDocument, vehicleDocuments,
  type SeoTask, type InsertSeoTask, seoTasks,
  type SeoActivityLog, type InsertSeoActivityLog, seoActivityLogs,
  type SeoAsset, type InsertSeoAsset, seoAssets,
  type SeoMetric, type InsertSeoMetric, seoMetrics,
  type SeoWebsite, type InsertSeoWebsite, seoWebsites,
  type SeoBlog, type InsertSeoBlog, seoBlogs,
  type AdAccount, type InsertAdAccount, adAccounts,
  type AdCampaign, type InsertAdCampaign, adCampaigns,
  type AdCampaignMetric, type InsertAdCampaignMetric, adCampaignMetrics,
  type DirectorySubmission, type InsertDirectorySubmission, directorySubmissions,
  type SocialPost, type InsertSocialPost, socialPosts,
  type BacklinkOpportunity, type InsertBacklinkOpportunity, backlinkOpportunities,
  type FreeListing, type InsertFreeListing, freeListings,
  type TrafficChannel, type InsertTrafficChannel, trafficChannels,
  type AiContentVariant, type InsertAiContentVariant, aiContentVariants,
  type AiOptimizationRun, type InsertAiOptimizationRun, aiOptimizationRuns,
  type SectorProfile, type InsertSectorProfile, sectorProfiles,
  type AiGeneratedImage, type InsertAiGeneratedImage, aiGeneratedImages,
  type AiBudgetSettings, type InsertAiBudgetSettings, aiBudgetSettings
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

function generateBookingRef(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let ref = 'LTN-';
  for (let i = 0; i < 8; i++) {
    ref += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return ref;
}

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getDrivers(): Promise<Driver[]>;
  getDriver(id: string): Promise<Driver | undefined>;
  getAvailableDrivers(): Promise<Driver[]>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  updateDriverStatus(id: string, status: string): Promise<Driver | undefined>;
  
  getBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingByRef(ref: string): Promise<Booking | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBooking(id: string, data: Partial<Booking>): Promise<Booking | undefined>;
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
  assignDriver(bookingId: string, driverId: string): Promise<Booking | undefined>;
  completeBooking(id: string): Promise<Booking | undefined>;
  deleteBooking(id: string): Promise<boolean>;
  
  getContactMessages(): Promise<ContactMessage[]>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  updateContactMessageStatus(id: string, status: string): Promise<ContactMessage | undefined>;
  
  // Mileage Rates
  getMileageRates(): Promise<MileageRate[]>;
  getMileageRate(id: string): Promise<MileageRate | undefined>;
  createMileageRate(rate: InsertMileageRate): Promise<MileageRate>;
  updateMileageRate(id: string, rate: Partial<InsertMileageRate>): Promise<MileageRate | undefined>;
  deleteMileageRate(id: string): Promise<boolean>;
  
  // Postcode Zones
  getPostcodeZones(): Promise<PostcodeZone[]>;
  getPostcodeZone(id: string): Promise<PostcodeZone | undefined>;
  createPostcodeZone(zone: InsertPostcodeZone): Promise<PostcodeZone>;
  updatePostcodeZone(id: string, zone: Partial<InsertPostcodeZone>): Promise<PostcodeZone | undefined>;
  deletePostcodeZone(id: string): Promise<boolean>;
  
  // Postcode Prices
  getPostcodePrices(): Promise<PostcodePrice[]>;
  getPostcodePrice(id: string): Promise<PostcodePrice | undefined>;
  getPostcodePriceByZones(fromZoneId: string, toZoneId: string): Promise<PostcodePrice | undefined>;
  createPostcodePrice(price: InsertPostcodePrice): Promise<PostcodePrice>;
  updatePostcodePrice(id: string, price: Partial<InsertPostcodePrice>): Promise<PostcodePrice | undefined>;
  deletePostcodePrice(id: string): Promise<boolean>;
  
  // Vehicle Types
  getVehicleTypes(): Promise<VehicleType[]>;
  getVehicleType(id: string): Promise<VehicleType | undefined>;
  createVehicleType(type: InsertVehicleType): Promise<VehicleType>;
  updateVehicleType(id: string, type: Partial<InsertVehicleType>): Promise<VehicleType | undefined>;
  deleteVehicleType(id: string): Promise<boolean>;
  
  // Promotions
  getPromotions(): Promise<Promotion[]>;
  getPromotion(id: string): Promise<Promotion | undefined>;
  getPromotionByCode(code: string): Promise<Promotion | undefined>;
  createPromotion(promo: InsertPromotion): Promise<Promotion>;
  updatePromotion(id: string, promo: Partial<InsertPromotion>): Promise<Promotion | undefined>;
  deletePromotion(id: string): Promise<boolean>;
  incrementPromotionUse(id: string): Promise<Promotion | undefined>;
  
  // Vehicles
  getVehicles(): Promise<Vehicle[]>;
  getVehicle(id: string): Promise<Vehicle | undefined>;
  getVehiclesByDriver(driverId: string): Promise<Vehicle[]>;
  createVehicle(vehicle: InsertVehicle): Promise<Vehicle>;
  updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle | undefined>;
  deleteVehicle(id: string): Promise<boolean>;
  
  // Driver Documents
  getDriverDocuments(): Promise<DriverDocument[]>;
  getDriverDocument(id: string): Promise<DriverDocument | undefined>;
  getDriverDocumentsByDriver(driverId: string): Promise<DriverDocument[]>;
  createDriverDocument(doc: InsertDriverDocument): Promise<DriverDocument>;
  updateDriverDocument(id: string, doc: Partial<InsertDriverDocument>): Promise<DriverDocument | undefined>;
  verifyDriverDocument(id: string, verifiedBy: string): Promise<DriverDocument | undefined>;
  deleteDriverDocument(id: string): Promise<boolean>;
  
  // Vehicle Documents
  getVehicleDocuments(): Promise<VehicleDocument[]>;
  getVehicleDocument(id: string): Promise<VehicleDocument | undefined>;
  getVehicleDocumentsByVehicle(vehicleId: string): Promise<VehicleDocument[]>;
  createVehicleDocument(doc: InsertVehicleDocument): Promise<VehicleDocument>;
  updateVehicleDocument(id: string, doc: Partial<InsertVehicleDocument>): Promise<VehicleDocument | undefined>;
  verifyVehicleDocument(id: string, verifiedBy: string): Promise<VehicleDocument | undefined>;
  deleteVehicleDocument(id: string): Promise<boolean>;
  
  // SEO Engine
  getSeoTasks(): Promise<SeoTask[]>;
  getSeoTask(id: string): Promise<SeoTask | undefined>;
  createSeoTask(task: InsertSeoTask): Promise<SeoTask>;
  updateSeoTask(id: string, task: Partial<SeoTask>): Promise<SeoTask | undefined>;
  deleteSeoTask(id: string): Promise<boolean>;
  
  getSeoActivityLogs(limit?: number): Promise<SeoActivityLog[]>;
  createSeoActivityLog(log: InsertSeoActivityLog): Promise<SeoActivityLog>;
  
  getSeoAssets(): Promise<SeoAsset[]>;
  getSeoAsset(id: string): Promise<SeoAsset | undefined>;
  createSeoAsset(asset: InsertSeoAsset): Promise<SeoAsset>;
  updateSeoAsset(id: string, asset: Partial<SeoAsset>): Promise<SeoAsset | undefined>;
  deleteSeoAsset(id: string): Promise<boolean>;
  
  getSeoMetrics(): Promise<SeoMetric[]>;
  createSeoMetric(metric: InsertSeoMetric): Promise<SeoMetric>;
  
  // SEO Websites
  getSeoWebsites(): Promise<SeoWebsite[]>;
  getSeoWebsite(id: string): Promise<SeoWebsite | undefined>;
  createSeoWebsite(website: InsertSeoWebsite): Promise<SeoWebsite>;
  updateSeoWebsite(id: string, website: Partial<SeoWebsite>): Promise<SeoWebsite | undefined>;
  deleteSeoWebsite(id: string): Promise<boolean>;
  
  // SEO Blogs
  getSeoBlogs(): Promise<SeoBlog[]>;
  getSeoBlog(id: string): Promise<SeoBlog | undefined>;
  createSeoBlog(blog: InsertSeoBlog): Promise<SeoBlog>;
  updateSeoBlog(id: string, blog: Partial<SeoBlog>): Promise<SeoBlog | undefined>;
  deleteSeoBlog(id: string): Promise<boolean>;
  publishSeoBlog(id: string): Promise<SeoBlog | undefined>;
  
  // Ad Accounts
  getAdAccounts(): Promise<AdAccount[]>;
  getAdAccount(id: string): Promise<AdAccount | undefined>;
  createAdAccount(account: InsertAdAccount): Promise<AdAccount>;
  updateAdAccount(id: string, account: Partial<AdAccount>): Promise<AdAccount | undefined>;
  deleteAdAccount(id: string): Promise<boolean>;
  
  // Ad Campaigns
  getAdCampaigns(): Promise<AdCampaign[]>;
  getAdCampaign(id: string): Promise<AdCampaign | undefined>;
  createAdCampaign(campaign: InsertAdCampaign): Promise<AdCampaign>;
  updateAdCampaign(id: string, campaign: Partial<AdCampaign>): Promise<AdCampaign | undefined>;
  deleteAdCampaign(id: string): Promise<boolean>;
  
  // Ad Campaign Metrics
  getAdCampaignMetrics(): Promise<AdCampaignMetric[]>;
  getAdCampaignMetricsByCampaign(campaignId: string): Promise<AdCampaignMetric[]>;
  createAdCampaignMetric(metric: InsertAdCampaignMetric): Promise<AdCampaignMetric>;
  
  // Directory Submissions
  getDirectorySubmissions(websiteId?: string): Promise<DirectorySubmission[]>;
  createDirectorySubmission(data: InsertDirectorySubmission): Promise<DirectorySubmission>;
  updateDirectorySubmission(id: string, data: Partial<DirectorySubmission>): Promise<DirectorySubmission | undefined>;
  deleteDirectorySubmission(id: string): Promise<boolean>;
  
  // Social Posts
  getSocialPosts(websiteId?: string): Promise<SocialPost[]>;
  createSocialPost(data: InsertSocialPost): Promise<SocialPost>;
  updateSocialPost(id: string, data: Partial<SocialPost>): Promise<SocialPost | undefined>;
  deleteSocialPost(id: string): Promise<boolean>;
  
  // Backlink Opportunities
  getBacklinkOpportunities(websiteId?: string): Promise<BacklinkOpportunity[]>;
  createBacklinkOpportunity(data: InsertBacklinkOpportunity): Promise<BacklinkOpportunity>;
  updateBacklinkOpportunity(id: string, data: Partial<BacklinkOpportunity>): Promise<BacklinkOpportunity | undefined>;
  deleteBacklinkOpportunity(id: string): Promise<boolean>;
  
  // Free Listings
  getFreeListings(websiteId?: string): Promise<FreeListing[]>;
  createFreeListing(data: InsertFreeListing): Promise<FreeListing>;
  updateFreeListing(id: string, data: Partial<FreeListing>): Promise<FreeListing | undefined>;
  deleteFreeListing(id: string): Promise<boolean>;
  
  // Traffic Channels
  getTrafficChannels(websiteId?: string): Promise<TrafficChannel[]>;
  createTrafficChannel(data: InsertTrafficChannel): Promise<TrafficChannel>;
  updateTrafficChannel(id: string, data: Partial<TrafficChannel>): Promise<TrafficChannel | undefined>;
  
  // AI Content Variants
  getAiContentVariants(websiteId?: string): Promise<AiContentVariant[]>;
  getAiContentVariant(id: string): Promise<AiContentVariant | undefined>;
  createAiContentVariant(data: InsertAiContentVariant): Promise<AiContentVariant>;
  updateAiContentVariant(id: string, data: Partial<InsertAiContentVariant>): Promise<AiContentVariant | undefined>;
  deleteAiContentVariant(id: string): Promise<void>;
  
  // AI Optimization Runs
  getAiOptimizationRuns(websiteId?: string): Promise<AiOptimizationRun[]>;
  createAiOptimizationRun(data: InsertAiOptimizationRun): Promise<AiOptimizationRun>;
  updateAiOptimizationRun(id: string, data: Partial<AiOptimizationRun>): Promise<AiOptimizationRun | undefined>;
  
  // Sector Profiles
  getSectorProfiles(websiteId?: string): Promise<SectorProfile[]>;
  getSectorProfile(id: string): Promise<SectorProfile | undefined>;
  createSectorProfile(data: InsertSectorProfile): Promise<SectorProfile>;
  updateSectorProfile(id: string, data: Partial<InsertSectorProfile>): Promise<SectorProfile | undefined>;
  
  // AI Generated Images
  getAiGeneratedImages(websiteId?: string): Promise<AiGeneratedImage[]>;
  createAiGeneratedImage(data: InsertAiGeneratedImage): Promise<AiGeneratedImage>;
  deleteAiGeneratedImage(id: string): Promise<void>;
  
  // AI Budget Settings
  getAiBudgetSettings(websiteId?: string): Promise<AiBudgetSettings | undefined>;
  createAiBudgetSettings(data: InsertAiBudgetSettings): Promise<AiBudgetSettings>;
  updateAiBudgetSettings(id: string, data: Partial<InsertAiBudgetSettings>): Promise<AiBudgetSettings | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getDrivers(): Promise<Driver[]> {
    return db.select().from(drivers).orderBy(desc(drivers.createdAt));
  }

  async getDriver(id: string): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }

  async getAvailableDrivers(): Promise<Driver[]> {
    return db.select().from(drivers).where(eq(drivers.status, 'available'));
  }

  async createDriver(driver: InsertDriver): Promise<Driver> {
    const [newDriver] = await db.insert(drivers).values(driver).returning();
    return newDriver;
  }

  async updateDriverStatus(id: string, status: string): Promise<Driver | undefined> {
    const [updated] = await db.update(drivers)
      .set({ status })
      .where(eq(drivers.id, id))
      .returning();
    return updated;
  }

  async getBookings(): Promise<Booking[]> {
    return db.select().from(bookings).orderBy(desc(bookings.createdAt));
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async getBookingByRef(ref: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.bookingRef, ref));
    return booking;
  }

  async createBooking(booking: InsertBooking): Promise<Booking> {
    const bookingRef = generateBookingRef();
    const [newBooking] = await db.insert(bookings).values({
      ...booking,
      bookingRef,
      status: 'pending'
    }).returning();
    return newBooking;
  }

  async updateBookingStatus(id: string, status: string): Promise<Booking | undefined> {
    const [updated] = await db.update(bookings)
      .set({ status, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  async updateBooking(id: string, data: Partial<Booking>): Promise<Booking | undefined> {
    const { id: _id, bookingRef: _ref, createdAt: _created, ...updateData } = data;
    const [updated] = await db.update(bookings)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return updated;
  }

  async assignDriver(bookingId: string, driverId: string): Promise<Booking | undefined> {
    const driver = await this.getDriver(driverId);
    if (!driver || driver.status !== 'available') {
      throw new Error('Driver not available');
    }
    
    const [updated] = await db.update(bookings)
      .set({ driverId, status: 'assigned', updatedAt: new Date() })
      .where(eq(bookings.id, bookingId))
      .returning();
    
    if (updated) {
      await db.update(drivers)
        .set({ status: 'busy' })
        .where(eq(drivers.id, driverId));
    }
    
    return updated;
  }
  
  async completeBooking(id: string): Promise<Booking | undefined> {
    const booking = await this.getBooking(id);
    if (!booking) return undefined;
    
    const [updated] = await db.update(bookings)
      .set({ status: 'completed', updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    
    if (updated && updated.driverId) {
      await db.update(drivers)
        .set({ status: 'available' })
        .where(eq(drivers.id, updated.driverId));
    }
    
    return updated;
  }

  async deleteBooking(id: string): Promise<boolean> {
    const booking = await this.getBooking(id);
    if (!booking) return false;
    
    // Only allow deletion of completed or cancelled bookings
    if (booking.status !== 'completed' && booking.status !== 'cancelled') {
      throw new Error('Can only delete completed or cancelled bookings');
    }
    
    // Release driver if assigned (cascade driver status)
    if (booking.driverId) {
      await db.update(drivers)
        .set({ status: 'available' })
        .where(eq(drivers.id, booking.driverId));
    }
    
    await db.delete(bookings).where(eq(bookings.id, id));
    return true;
  }

  async getContactMessages(): Promise<ContactMessage[]> {
    return db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt));
  }

  async createContactMessage(message: InsertContactMessage): Promise<ContactMessage> {
    const [newMessage] = await db.insert(contactMessages).values(message).returning();
    return newMessage;
  }

  async updateContactMessageStatus(id: string, status: string): Promise<ContactMessage | undefined> {
    const [updated] = await db.update(contactMessages)
      .set({ status })
      .where(eq(contactMessages.id, id))
      .returning();
    return updated;
  }

  // Mileage Rates
  async getMileageRates(): Promise<MileageRate[]> {
    return db.select().from(mileageRates).orderBy(desc(mileageRates.createdAt));
  }

  async getMileageRate(id: string): Promise<MileageRate | undefined> {
    const [rate] = await db.select().from(mileageRates).where(eq(mileageRates.id, id));
    return rate;
  }

  async createMileageRate(rate: InsertMileageRate): Promise<MileageRate> {
    const [newRate] = await db.insert(mileageRates).values(rate).returning();
    return newRate;
  }

  async updateMileageRate(id: string, rate: Partial<InsertMileageRate>): Promise<MileageRate | undefined> {
    const [updated] = await db.update(mileageRates)
      .set(rate)
      .where(eq(mileageRates.id, id))
      .returning();
    return updated;
  }

  async deleteMileageRate(id: string): Promise<boolean> {
    const result = await db.delete(mileageRates).where(eq(mileageRates.id, id));
    return true;
  }

  // Postcode Zones
  async getPostcodeZones(): Promise<PostcodeZone[]> {
    return db.select().from(postcodeZones).orderBy(postcodeZones.zoneName);
  }

  async getPostcodeZone(id: string): Promise<PostcodeZone | undefined> {
    const [zone] = await db.select().from(postcodeZones).where(eq(postcodeZones.id, id));
    return zone;
  }

  async createPostcodeZone(zone: InsertPostcodeZone): Promise<PostcodeZone> {
    const [newZone] = await db.insert(postcodeZones).values(zone).returning();
    return newZone;
  }

  async updatePostcodeZone(id: string, zone: Partial<InsertPostcodeZone>): Promise<PostcodeZone | undefined> {
    const [updated] = await db.update(postcodeZones)
      .set(zone)
      .where(eq(postcodeZones.id, id))
      .returning();
    return updated;
  }

  async deletePostcodeZone(id: string): Promise<boolean> {
    await db.delete(postcodeZones).where(eq(postcodeZones.id, id));
    return true;
  }

  // Postcode Prices
  async getPostcodePrices(): Promise<PostcodePrice[]> {
    return db.select().from(postcodePrices).orderBy(desc(postcodePrices.createdAt));
  }

  async getPostcodePrice(id: string): Promise<PostcodePrice | undefined> {
    const [price] = await db.select().from(postcodePrices).where(eq(postcodePrices.id, id));
    return price;
  }

  async getPostcodePriceByZones(fromZoneId: string, toZoneId: string): Promise<PostcodePrice | undefined> {
    const [price] = await db.select().from(postcodePrices)
      .where(and(
        eq(postcodePrices.fromZoneId, fromZoneId),
        eq(postcodePrices.toZoneId, toZoneId)
      ));
    return price;
  }

  async createPostcodePrice(price: InsertPostcodePrice): Promise<PostcodePrice> {
    const [newPrice] = await db.insert(postcodePrices).values(price).returning();
    return newPrice;
  }

  async updatePostcodePrice(id: string, price: Partial<InsertPostcodePrice>): Promise<PostcodePrice | undefined> {
    const [updated] = await db.update(postcodePrices)
      .set(price)
      .where(eq(postcodePrices.id, id))
      .returning();
    return updated;
  }

  async deletePostcodePrice(id: string): Promise<boolean> {
    await db.delete(postcodePrices).where(eq(postcodePrices.id, id));
    return true;
  }

  // Vehicle Types
  async getVehicleTypes(): Promise<VehicleType[]> {
    return db.select().from(vehicleTypes).orderBy(vehicleTypes.sortOrder);
  }

  async getVehicleType(id: string): Promise<VehicleType | undefined> {
    const [type] = await db.select().from(vehicleTypes).where(eq(vehicleTypes.id, id));
    return type;
  }

  async createVehicleType(type: InsertVehicleType): Promise<VehicleType> {
    const [newType] = await db.insert(vehicleTypes).values(type).returning();
    return newType;
  }

  async updateVehicleType(id: string, type: Partial<InsertVehicleType>): Promise<VehicleType | undefined> {
    const [updated] = await db.update(vehicleTypes)
      .set(type)
      .where(eq(vehicleTypes.id, id))
      .returning();
    return updated;
  }

  async deleteVehicleType(id: string): Promise<boolean> {
    await db.delete(vehicleTypes).where(eq(vehicleTypes.id, id));
    return true;
  }

  // Promotions
  async getPromotions(): Promise<Promotion[]> {
    return db.select().from(promotions).orderBy(desc(promotions.createdAt));
  }

  async getPromotion(id: string): Promise<Promotion | undefined> {
    const [promo] = await db.select().from(promotions).where(eq(promotions.id, id));
    return promo;
  }

  async getPromotionByCode(code: string): Promise<Promotion | undefined> {
    const [promo] = await db.select().from(promotions).where(eq(promotions.code, code.toUpperCase()));
    return promo;
  }

  async createPromotion(promo: InsertPromotion): Promise<Promotion> {
    const [newPromo] = await db.insert(promotions).values({
      ...promo,
      code: promo.code.toUpperCase()
    }).returning();
    return newPromo;
  }

  async updatePromotion(id: string, promo: Partial<InsertPromotion>): Promise<Promotion | undefined> {
    const updateData = promo.code ? { ...promo, code: promo.code.toUpperCase() } : promo;
    const [updated] = await db.update(promotions)
      .set(updateData)
      .where(eq(promotions.id, id))
      .returning();
    return updated;
  }

  async deletePromotion(id: string): Promise<boolean> {
    await db.delete(promotions).where(eq(promotions.id, id));
    return true;
  }

  async incrementPromotionUse(id: string): Promise<Promotion | undefined> {
    const promo = await this.getPromotion(id);
    if (!promo) return undefined;
    const [updated] = await db.update(promotions)
      .set({ usedCount: (promo.usedCount || 0) + 1 })
      .where(eq(promotions.id, id))
      .returning();
    return updated;
  }

  // Vehicles
  async getVehicles(): Promise<Vehicle[]> {
    return db.select().from(vehicles).orderBy(desc(vehicles.createdAt));
  }

  async getVehicle(id: string): Promise<Vehicle | undefined> {
    const [vehicle] = await db.select().from(vehicles).where(eq(vehicles.id, id));
    return vehicle;
  }

  async getVehiclesByDriver(driverId: string): Promise<Vehicle[]> {
    return db.select().from(vehicles).where(eq(vehicles.driverId, driverId));
  }

  async createVehicle(vehicle: InsertVehicle): Promise<Vehicle> {
    const [newVehicle] = await db.insert(vehicles).values(vehicle).returning();
    return newVehicle;
  }

  async updateVehicle(id: string, vehicle: Partial<InsertVehicle>): Promise<Vehicle | undefined> {
    const [updated] = await db.update(vehicles)
      .set(vehicle)
      .where(eq(vehicles.id, id))
      .returning();
    return updated;
  }

  async deleteVehicle(id: string): Promise<boolean> {
    await db.delete(vehicles).where(eq(vehicles.id, id));
    return true;
  }

  // Driver Documents
  async getDriverDocuments(): Promise<DriverDocument[]> {
    return db.select().from(driverDocuments).orderBy(desc(driverDocuments.uploadedAt));
  }

  async getDriverDocument(id: string): Promise<DriverDocument | undefined> {
    const [doc] = await db.select().from(driverDocuments).where(eq(driverDocuments.id, id));
    return doc;
  }

  async getDriverDocumentsByDriver(driverId: string): Promise<DriverDocument[]> {
    return db.select().from(driverDocuments).where(eq(driverDocuments.driverId, driverId));
  }

  async createDriverDocument(doc: InsertDriverDocument): Promise<DriverDocument> {
    const [newDoc] = await db.insert(driverDocuments).values(doc).returning();
    return newDoc;
  }

  async updateDriverDocument(id: string, doc: Partial<InsertDriverDocument>): Promise<DriverDocument | undefined> {
    const [updated] = await db.update(driverDocuments)
      .set(doc)
      .where(eq(driverDocuments.id, id))
      .returning();
    return updated;
  }

  async verifyDriverDocument(id: string, verifiedBy: string): Promise<DriverDocument | undefined> {
    const [updated] = await db.update(driverDocuments)
      .set({ status: 'verified', verifiedBy, verifiedAt: new Date() })
      .where(eq(driverDocuments.id, id))
      .returning();
    return updated;
  }

  async deleteDriverDocument(id: string): Promise<boolean> {
    await db.delete(driverDocuments).where(eq(driverDocuments.id, id));
    return true;
  }

  // Vehicle Documents
  async getVehicleDocuments(): Promise<VehicleDocument[]> {
    return db.select().from(vehicleDocuments).orderBy(desc(vehicleDocuments.uploadedAt));
  }

  async getVehicleDocument(id: string): Promise<VehicleDocument | undefined> {
    const [doc] = await db.select().from(vehicleDocuments).where(eq(vehicleDocuments.id, id));
    return doc;
  }

  async getVehicleDocumentsByVehicle(vehicleId: string): Promise<VehicleDocument[]> {
    return db.select().from(vehicleDocuments).where(eq(vehicleDocuments.vehicleId, vehicleId));
  }

  async createVehicleDocument(doc: InsertVehicleDocument): Promise<VehicleDocument> {
    const [newDoc] = await db.insert(vehicleDocuments).values(doc).returning();
    return newDoc;
  }

  async updateVehicleDocument(id: string, doc: Partial<InsertVehicleDocument>): Promise<VehicleDocument | undefined> {
    const [updated] = await db.update(vehicleDocuments)
      .set(doc)
      .where(eq(vehicleDocuments.id, id))
      .returning();
    return updated;
  }

  async verifyVehicleDocument(id: string, verifiedBy: string): Promise<VehicleDocument | undefined> {
    const [updated] = await db.update(vehicleDocuments)
      .set({ status: 'verified', verifiedBy, verifiedAt: new Date() })
      .where(eq(vehicleDocuments.id, id))
      .returning();
    return updated;
  }

  async deleteVehicleDocument(id: string): Promise<boolean> {
    await db.delete(vehicleDocuments).where(eq(vehicleDocuments.id, id));
    return true;
  }

  // SEO Engine Methods
  async getSeoTasks(): Promise<SeoTask[]> {
    return db.select().from(seoTasks).orderBy(desc(seoTasks.createdAt));
  }

  async getSeoTask(id: string): Promise<SeoTask | undefined> {
    const [task] = await db.select().from(seoTasks).where(eq(seoTasks.id, id));
    return task;
  }

  async createSeoTask(task: InsertSeoTask): Promise<SeoTask> {
    const [newTask] = await db.insert(seoTasks).values(task).returning();
    return newTask;
  }

  async updateSeoTask(id: string, task: Partial<SeoTask>): Promise<SeoTask | undefined> {
    const [updated] = await db.update(seoTasks)
      .set(task)
      .where(eq(seoTasks.id, id))
      .returning();
    return updated;
  }

  async deleteSeoTask(id: string): Promise<boolean> {
    await db.delete(seoTasks).where(eq(seoTasks.id, id));
    return true;
  }

  async getSeoActivityLogs(limit: number = 50): Promise<SeoActivityLog[]> {
    return db.select().from(seoActivityLogs).orderBy(desc(seoActivityLogs.createdAt)).limit(limit);
  }

  async createSeoActivityLog(log: InsertSeoActivityLog): Promise<SeoActivityLog> {
    const [newLog] = await db.insert(seoActivityLogs).values(log).returning();
    return newLog;
  }

  async getSeoAssets(): Promise<SeoAsset[]> {
    return db.select().from(seoAssets).orderBy(desc(seoAssets.createdAt));
  }

  async getSeoAsset(id: string): Promise<SeoAsset | undefined> {
    const [asset] = await db.select().from(seoAssets).where(eq(seoAssets.id, id));
    return asset;
  }

  async createSeoAsset(asset: InsertSeoAsset): Promise<SeoAsset> {
    const [newAsset] = await db.insert(seoAssets).values(asset).returning();
    return newAsset;
  }

  async updateSeoAsset(id: string, asset: Partial<SeoAsset>): Promise<SeoAsset | undefined> {
    const [updated] = await db.update(seoAssets)
      .set({ ...asset, updatedAt: new Date() })
      .where(eq(seoAssets.id, id))
      .returning();
    return updated;
  }

  async deleteSeoAsset(id: string): Promise<boolean> {
    await db.delete(seoAssets).where(eq(seoAssets.id, id));
    return true;
  }

  async getSeoMetrics(): Promise<SeoMetric[]> {
    return db.select().from(seoMetrics).orderBy(desc(seoMetrics.recordedAt));
  }

  async createSeoMetric(metric: InsertSeoMetric): Promise<SeoMetric> {
    const [newMetric] = await db.insert(seoMetrics).values(metric).returning();
    return newMetric;
  }

  // SEO Websites
  async getSeoWebsites(): Promise<SeoWebsite[]> {
    return db.select().from(seoWebsites).orderBy(desc(seoWebsites.createdAt));
  }

  async getSeoWebsite(id: string): Promise<SeoWebsite | undefined> {
    const [website] = await db.select().from(seoWebsites).where(eq(seoWebsites.id, id));
    return website;
  }

  async createSeoWebsite(website: InsertSeoWebsite): Promise<SeoWebsite> {
    const [newWebsite] = await db.insert(seoWebsites).values(website).returning();
    return newWebsite;
  }

  async updateSeoWebsite(id: string, website: Partial<SeoWebsite>): Promise<SeoWebsite | undefined> {
    const [updated] = await db.update(seoWebsites)
      .set(website)
      .where(eq(seoWebsites.id, id))
      .returning();
    return updated;
  }

  async deleteSeoWebsite(id: string): Promise<boolean> {
    await db.delete(seoWebsites).where(eq(seoWebsites.id, id));
    return true;
  }

  // SEO Blogs
  async getSeoBlogs(): Promise<SeoBlog[]> {
    return db.select().from(seoBlogs).orderBy(desc(seoBlogs.createdAt));
  }

  async getSeoBlog(id: string): Promise<SeoBlog | undefined> {
    const [blog] = await db.select().from(seoBlogs).where(eq(seoBlogs.id, id));
    return blog;
  }

  async createSeoBlog(blog: InsertSeoBlog): Promise<SeoBlog> {
    const [newBlog] = await db.insert(seoBlogs).values(blog).returning();
    return newBlog;
  }

  async updateSeoBlog(id: string, blog: Partial<SeoBlog>): Promise<SeoBlog | undefined> {
    const [updated] = await db.update(seoBlogs)
      .set({ ...blog, updatedAt: new Date() })
      .where(eq(seoBlogs.id, id))
      .returning();
    return updated;
  }

  async deleteSeoBlog(id: string): Promise<boolean> {
    await db.delete(seoBlogs).where(eq(seoBlogs.id, id));
    return true;
  }

  async publishSeoBlog(id: string): Promise<SeoBlog | undefined> {
    const [updated] = await db.update(seoBlogs)
      .set({ 
        isPublished: true, 
        publishedAt: new Date(),
        status: 'published',
        updatedAt: new Date()
      })
      .where(eq(seoBlogs.id, id))
      .returning();
    return updated;
  }

  // Ad Accounts
  async getAdAccounts(): Promise<AdAccount[]> {
    return db.select().from(adAccounts).orderBy(desc(adAccounts.createdAt));
  }

  async getAdAccount(id: string): Promise<AdAccount | undefined> {
    const [account] = await db.select().from(adAccounts).where(eq(adAccounts.id, id));
    return account;
  }

  async createAdAccount(account: InsertAdAccount): Promise<AdAccount> {
    const [newAccount] = await db.insert(adAccounts).values(account).returning();
    return newAccount;
  }

  async updateAdAccount(id: string, account: Partial<AdAccount>): Promise<AdAccount | undefined> {
    const [updated] = await db.update(adAccounts)
      .set(account)
      .where(eq(adAccounts.id, id))
      .returning();
    return updated;
  }

  async deleteAdAccount(id: string): Promise<boolean> {
    await db.delete(adAccounts).where(eq(adAccounts.id, id));
    return true;
  }

  // Ad Campaigns
  async getAdCampaigns(): Promise<AdCampaign[]> {
    return db.select().from(adCampaigns).orderBy(desc(adCampaigns.createdAt));
  }

  async getAdCampaign(id: string): Promise<AdCampaign | undefined> {
    const [campaign] = await db.select().from(adCampaigns).where(eq(adCampaigns.id, id));
    return campaign;
  }

  async createAdCampaign(campaign: InsertAdCampaign): Promise<AdCampaign> {
    const [newCampaign] = await db.insert(adCampaigns).values(campaign).returning();
    return newCampaign;
  }

  async updateAdCampaign(id: string, campaign: Partial<AdCampaign>): Promise<AdCampaign | undefined> {
    const [updated] = await db.update(adCampaigns)
      .set(campaign)
      .where(eq(adCampaigns.id, id))
      .returning();
    return updated;
  }

  async deleteAdCampaign(id: string): Promise<boolean> {
    await db.delete(adCampaigns).where(eq(adCampaigns.id, id));
    return true;
  }

  // Ad Campaign Metrics
  async getAdCampaignMetrics(): Promise<AdCampaignMetric[]> {
    return db.select().from(adCampaignMetrics).orderBy(desc(adCampaignMetrics.createdAt));
  }

  async getAdCampaignMetricsByCampaign(campaignId: string): Promise<AdCampaignMetric[]> {
    return db.select().from(adCampaignMetrics)
      .where(eq(adCampaignMetrics.campaignId, campaignId))
      .orderBy(desc(adCampaignMetrics.date));
  }

  async createAdCampaignMetric(metric: InsertAdCampaignMetric): Promise<AdCampaignMetric> {
    const [newMetric] = await db.insert(adCampaignMetrics).values(metric).returning();
    return newMetric;
  }

  // Directory Submissions
  async getDirectorySubmissions(websiteId?: string): Promise<DirectorySubmission[]> {
    if (websiteId) {
      return db.select().from(directorySubmissions)
        .where(eq(directorySubmissions.websiteId, websiteId))
        .orderBy(desc(directorySubmissions.createdAt));
    }
    return db.select().from(directorySubmissions).orderBy(desc(directorySubmissions.createdAt));
  }

  async createDirectorySubmission(data: InsertDirectorySubmission): Promise<DirectorySubmission> {
    const [newSubmission] = await db.insert(directorySubmissions).values(data).returning();
    return newSubmission;
  }

  async updateDirectorySubmission(id: string, data: Partial<DirectorySubmission>): Promise<DirectorySubmission | undefined> {
    const [updated] = await db.update(directorySubmissions)
      .set(data)
      .where(eq(directorySubmissions.id, id))
      .returning();
    return updated;
  }

  async deleteDirectorySubmission(id: string): Promise<boolean> {
    await db.delete(directorySubmissions).where(eq(directorySubmissions.id, id));
    return true;
  }

  // Social Posts
  async getSocialPosts(websiteId?: string): Promise<SocialPost[]> {
    if (websiteId) {
      return db.select().from(socialPosts)
        .where(eq(socialPosts.websiteId, websiteId))
        .orderBy(desc(socialPosts.createdAt));
    }
    return db.select().from(socialPosts).orderBy(desc(socialPosts.createdAt));
  }

  async createSocialPost(data: InsertSocialPost): Promise<SocialPost> {
    const [newPost] = await db.insert(socialPosts).values(data).returning();
    return newPost;
  }

  async updateSocialPost(id: string, data: Partial<SocialPost>): Promise<SocialPost | undefined> {
    const [updated] = await db.update(socialPosts)
      .set(data)
      .where(eq(socialPosts.id, id))
      .returning();
    return updated;
  }

  async deleteSocialPost(id: string): Promise<boolean> {
    await db.delete(socialPosts).where(eq(socialPosts.id, id));
    return true;
  }

  // Backlink Opportunities
  async getBacklinkOpportunities(websiteId?: string): Promise<BacklinkOpportunity[]> {
    if (websiteId) {
      return db.select().from(backlinkOpportunities)
        .where(eq(backlinkOpportunities.websiteId, websiteId))
        .orderBy(desc(backlinkOpportunities.createdAt));
    }
    return db.select().from(backlinkOpportunities).orderBy(desc(backlinkOpportunities.createdAt));
  }

  async createBacklinkOpportunity(data: InsertBacklinkOpportunity): Promise<BacklinkOpportunity> {
    const [newOpportunity] = await db.insert(backlinkOpportunities).values(data).returning();
    return newOpportunity;
  }

  async updateBacklinkOpportunity(id: string, data: Partial<BacklinkOpportunity>): Promise<BacklinkOpportunity | undefined> {
    const [updated] = await db.update(backlinkOpportunities)
      .set(data)
      .where(eq(backlinkOpportunities.id, id))
      .returning();
    return updated;
  }

  async deleteBacklinkOpportunity(id: string): Promise<boolean> {
    await db.delete(backlinkOpportunities).where(eq(backlinkOpportunities.id, id));
    return true;
  }

  // Free Listings
  async getFreeListings(websiteId?: string): Promise<FreeListing[]> {
    if (websiteId) {
      return db.select().from(freeListings)
        .where(eq(freeListings.websiteId, websiteId))
        .orderBy(desc(freeListings.createdAt));
    }
    return db.select().from(freeListings).orderBy(desc(freeListings.createdAt));
  }

  async createFreeListing(data: InsertFreeListing): Promise<FreeListing> {
    const [newListing] = await db.insert(freeListings).values(data).returning();
    return newListing;
  }

  async updateFreeListing(id: string, data: Partial<FreeListing>): Promise<FreeListing | undefined> {
    const [updated] = await db.update(freeListings)
      .set(data)
      .where(eq(freeListings.id, id))
      .returning();
    return updated;
  }

  async deleteFreeListing(id: string): Promise<boolean> {
    await db.delete(freeListings).where(eq(freeListings.id, id));
    return true;
  }

  // Traffic Channels
  async getTrafficChannels(websiteId?: string): Promise<TrafficChannel[]> {
    if (websiteId) {
      return db.select().from(trafficChannels)
        .where(eq(trafficChannels.websiteId, websiteId))
        .orderBy(desc(trafficChannels.createdAt));
    }
    return db.select().from(trafficChannels).orderBy(desc(trafficChannels.createdAt));
  }

  async createTrafficChannel(data: InsertTrafficChannel): Promise<TrafficChannel> {
    const [newChannel] = await db.insert(trafficChannels).values(data).returning();
    return newChannel;
  }

  async updateTrafficChannel(id: string, data: Partial<TrafficChannel>): Promise<TrafficChannel | undefined> {
    const [updated] = await db.update(trafficChannels)
      .set(data)
      .where(eq(trafficChannels.id, id))
      .returning();
    return updated;
  }

  // AI Content Variants
  async getAiContentVariants(websiteId?: string): Promise<AiContentVariant[]> {
    if (websiteId) {
      return db.select().from(aiContentVariants)
        .where(eq(aiContentVariants.websiteId, websiteId))
        .orderBy(desc(aiContentVariants.createdAt));
    }
    return db.select().from(aiContentVariants).orderBy(desc(aiContentVariants.createdAt));
  }

  async getAiContentVariant(id: string): Promise<AiContentVariant | undefined> {
    const [variant] = await db.select().from(aiContentVariants).where(eq(aiContentVariants.id, id));
    return variant;
  }

  async createAiContentVariant(data: InsertAiContentVariant): Promise<AiContentVariant> {
    const [newVariant] = await db.insert(aiContentVariants).values(data).returning();
    return newVariant;
  }

  async updateAiContentVariant(id: string, data: Partial<InsertAiContentVariant>): Promise<AiContentVariant | undefined> {
    const [updated] = await db.update(aiContentVariants)
      .set(data)
      .where(eq(aiContentVariants.id, id))
      .returning();
    return updated;
  }

  async deleteAiContentVariant(id: string): Promise<void> {
    await db.delete(aiContentVariants).where(eq(aiContentVariants.id, id));
  }

  // AI Optimization Runs
  async getAiOptimizationRuns(websiteId?: string): Promise<AiOptimizationRun[]> {
    if (websiteId) {
      return db.select().from(aiOptimizationRuns)
        .where(eq(aiOptimizationRuns.websiteId, websiteId))
        .orderBy(desc(aiOptimizationRuns.startedAt));
    }
    return db.select().from(aiOptimizationRuns).orderBy(desc(aiOptimizationRuns.startedAt));
  }

  async createAiOptimizationRun(data: InsertAiOptimizationRun): Promise<AiOptimizationRun> {
    const [newRun] = await db.insert(aiOptimizationRuns).values(data).returning();
    return newRun;
  }

  async updateAiOptimizationRun(id: string, data: Partial<AiOptimizationRun>): Promise<AiOptimizationRun | undefined> {
    const [updated] = await db.update(aiOptimizationRuns)
      .set(data)
      .where(eq(aiOptimizationRuns.id, id))
      .returning();
    return updated;
  }

  // Sector Profiles
  async getSectorProfiles(websiteId?: string): Promise<SectorProfile[]> {
    if (websiteId) {
      return db.select().from(sectorProfiles)
        .where(eq(sectorProfiles.websiteId, websiteId))
        .orderBy(desc(sectorProfiles.createdAt));
    }
    return db.select().from(sectorProfiles).orderBy(desc(sectorProfiles.createdAt));
  }

  async getSectorProfile(id: string): Promise<SectorProfile | undefined> {
    const [profile] = await db.select().from(sectorProfiles).where(eq(sectorProfiles.id, id));
    return profile;
  }

  async createSectorProfile(data: InsertSectorProfile): Promise<SectorProfile> {
    const [newProfile] = await db.insert(sectorProfiles).values(data).returning();
    return newProfile;
  }

  async updateSectorProfile(id: string, data: Partial<InsertSectorProfile>): Promise<SectorProfile | undefined> {
    const [updated] = await db.update(sectorProfiles)
      .set(data)
      .where(eq(sectorProfiles.id, id))
      .returning();
    return updated;
  }

  // AI Generated Images
  async getAiGeneratedImages(websiteId?: string): Promise<AiGeneratedImage[]> {
    if (websiteId) {
      return db.select().from(aiGeneratedImages)
        .where(eq(aiGeneratedImages.websiteId, websiteId))
        .orderBy(desc(aiGeneratedImages.createdAt));
    }
    return db.select().from(aiGeneratedImages).orderBy(desc(aiGeneratedImages.createdAt));
  }

  async createAiGeneratedImage(data: InsertAiGeneratedImage): Promise<AiGeneratedImage> {
    const [newImage] = await db.insert(aiGeneratedImages).values(data).returning();
    return newImage;
  }

  async deleteAiGeneratedImage(id: string): Promise<void> {
    await db.delete(aiGeneratedImages).where(eq(aiGeneratedImages.id, id));
  }

  // AI Budget Settings
  async getAiBudgetSettings(websiteId?: string): Promise<AiBudgetSettings | undefined> {
    if (websiteId) {
      const [settings] = await db.select().from(aiBudgetSettings)
        .where(eq(aiBudgetSettings.websiteId, websiteId));
      return settings;
    }
    const [settings] = await db.select().from(aiBudgetSettings).limit(1);
    return settings;
  }

  async createAiBudgetSettings(data: InsertAiBudgetSettings): Promise<AiBudgetSettings> {
    const [newSettings] = await db.insert(aiBudgetSettings).values(data).returning();
    return newSettings;
  }

  async updateAiBudgetSettings(id: string, data: Partial<InsertAiBudgetSettings>): Promise<AiBudgetSettings | undefined> {
    const [updated] = await db.update(aiBudgetSettings)
      .set(data)
      .where(eq(aiBudgetSettings.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
