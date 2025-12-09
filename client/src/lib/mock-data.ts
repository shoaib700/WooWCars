import { Car, ShieldCheck, Users, Briefcase } from "lucide-react";

export type VehicleType = {
  id: string;
  name: string;
  description: string;
  capacity: number;
  luggage: number;
  basePrice: number;
  pricePerMile: number;
  image: string;
  features: string[];
};

export const VEHICLES: VehicleType[] = [
  {
    id: "saloon",
    name: "Standard Saloon",
    description: "Perfect for reliable everyday local travel and airport runs.",
    capacity: 4,
    luggage: 2,
    basePrice: 12,
    pricePerMile: 2.2,
    image: "standard",
    features: ["Air Con", "GPS Tracking", "Comfortable"],
  },
  {
    id: "estate",
    name: "Estate Car",
    description: "Extra luggage space for airport transfers and golf trips.",
    capacity: 4,
    luggage: 4,
    basePrice: 15,
    pricePerMile: 2.4,
    image: "estate",
    features: ["Large Boot", "Child Seats Available", "Spacious"],
  },
  {
    id: "executive",
    name: "Executive (E-Class)",
    description: "Travel in luxury with our Mercedes-Benz E-Class fleet.",
    capacity: 3,
    luggage: 2,
    basePrice: 35,
    pricePerMile: 3.5,
    image: "executive",
    features: ["Leather Interior", "Bottled Water", "Wi-Fi", "Meet & Greet"],
  },
  {
    id: "mpv",
    name: "MPV (6-Seater)",
    description: "Ideal for families and small groups.",
    capacity: 6,
    luggage: 4,
    basePrice: 25,
    pricePerMile: 3.0,
    image: "mpv",
    features: ["Group Travel", "Extra Headroom", "Flexible Seating"],
  },
  {
    id: "mpv_plus",
    name: "MPV+ (8-Seater)",
    description: "Maximum space for large groups and excessive luggage.",
    capacity: 8,
    luggage: 8,
    basePrice: 40,
    pricePerMile: 4.0,
    image: "mpv",
    features: ["Large Group", "Airport Shuttle", "Conference Travel"],
  },
];

export const SERVICE_AREAS = [
  "Reigate",
  "Redhill",
  "Gatwick Airport",
  "Heathrow Airport",
  "Merstham",
  "Earlswood",
  "South Park",
  "Meadvale",
  "South Nutfield",
  "Salfords",
  "Horley",
  "Banstead",
  "Kingswood",
];

export const AIRPORT_PRICES = {
  "Gatwick": 30,
  "Heathrow": 68,
  "Luton": 90,
  "Stansted": 105,
  "City": 95,
};
