import { Car, ShieldCheck, Users, Briefcase } from "lucide-react";

export type VehicleType = {
  id: string;
  name: string;
  description: string;
  capacity: number;
  luggage: number;
  basePrice: number;
  pricePerMile: number;
  image: string; // We'll use Lucide icons for now to be fast/clean
  features: string[];
};

export const VEHICLES: VehicleType[] = [
  {
    id: "standard",
    name: "Standard Saloon",
    description: "Reliable and comfortable for everyday travel.",
    capacity: 4,
    luggage: 2,
    basePrice: 15,
    pricePerMile: 2.5,
    image: "standard",
    features: ["Air Conditioning", "Bluetooth", "Comfortable Seating"],
  },
  {
    id: "executive",
    name: "Executive Class",
    description: "Premium travel for business and special occasions.",
    capacity: 3,
    luggage: 2,
    basePrice: 25,
    pricePerMile: 4.0,
    image: "executive",
    features: ["Leather Seats", "Bottled Water", "Wi-Fi", "Professional Chauffeur"],
  },
  {
    id: "mpv",
    name: "MPV / 6-Seater",
    description: "Spacious option for groups and extra luggage.",
    capacity: 6,
    luggage: 4,
    basePrice: 30,
    pricePerMile: 3.5,
    image: "mpv",
    features: ["Extra Legroom", "Large Boot", "Child Seats Available"],
  },
];

export const SERVICE_AREAS = [
  "Central London",
  "Heathrow Airport",
  "Gatwick Airport",
  "City Airport",
  "Canary Wharf",
  "West End",
];
