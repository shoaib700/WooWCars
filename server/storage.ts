import { 
  type User, type InsertUser, users,
  type Driver, type InsertDriver, drivers,
  type Booking, type InsertBooking, bookings,
  type ContactMessage, type InsertContactMessage, contactMessages
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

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
  updateBookingStatus(id: string, status: string): Promise<Booking | undefined>;
  assignDriver(bookingId: string, driverId: string): Promise<Booking | undefined>;
  completeBooking(id: string): Promise<Booking | undefined>;
  
  getContactMessages(): Promise<ContactMessage[]>;
  createContactMessage(message: InsertContactMessage): Promise<ContactMessage>;
  updateContactMessageStatus(id: string, status: string): Promise<ContactMessage | undefined>;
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
}

export const storage = new DatabaseStorage();
