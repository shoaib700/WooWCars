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
    id: "standard",
    name: "Standard Saloon",
    description: "Economy choice for solo travelers or couples.",
    capacity: 3,
    luggage: 2,
    basePrice: 45,
    pricePerMile: 2.5,
    image: "standard",
    features: ["Air Con", "Flight Monitoring", "Free Waiting Time"],
  },
  {
    id: "estate",
    name: "Estate / Station Wagon",
    description: "Extra luggage space for airport runs.",
    capacity: 4,
    luggage: 4,
    basePrice: 55,
    pricePerMile: 2.8,
    image: "estate",
    features: ["Large Boot", "Child Seats", "Comfortable"],
  },
  {
    id: "executive",
    name: "Executive (E-Class)",
    description: "Business class comfort for airport transfers.",
    capacity: 3,
    luggage: 2,
    basePrice: 75,
    pricePerMile: 3.5,
    image: "executive",
    features: ["Leather Seats", "Bottled Water", "Meet & Greet Included"],
  },
  {
    id: "mpv",
    name: "MPV (6-Seater)",
    description: "Perfect for families with extra bags.",
    capacity: 6,
    luggage: 5,
    basePrice: 65,
    pricePerMile: 3.2,
    image: "mpv",
    features: ["Spacious", "Group Travel", "Booster Seats"],
  },
  {
    id: "mpv_plus",
    name: "Minibus (8-Seater)",
    description: "Large groups and golf clubs.",
    capacity: 8,
    luggage: 8,
    basePrice: 90,
    pricePerMile: 4.5,
    image: "mpv",
    features: ["Maximum Capacity", "Conference Travel", "Ample Luggage"],
  },
];

export const POPULAR_ROUTES = [
  { name: "Central London", price: "£65" },
  { name: "Gatwick Airport", price: "£75" },
  { name: "Oxford", price: "£95" },
  { name: "Cambridge", price: "£130" },
  { name: "Southampton", price: "£110" },
  { name: "Brighton", price: "£120" },
];
