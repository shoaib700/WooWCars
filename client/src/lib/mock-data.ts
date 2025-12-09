import { Car, ShieldCheck, Users, Briefcase, Plane } from "lucide-react";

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
    description: "Ideal for solo travelers or couples with light luggage.",
    capacity: 3,
    luggage: 2,
    basePrice: 45,
    pricePerMile: 2.5,
    image: "saloon",
    features: ["Air Con", "GPS", "Comfortable"],
  },
  {
    id: "estate",
    name: "Estate Car",
    description: "Extra boot space for airport runs and golf trips.",
    capacity: 4,
    luggage: 4,
    basePrice: 55,
    pricePerMile: 2.8,
    image: "estate",
    features: ["Large Boot", "Child Friendly", "Spacious"],
  },
  {
    id: "executive",
    name: "Executive Class",
    description: "Travel in luxury with our Mercedes E-Class fleet.",
    capacity: 3,
    luggage: 2,
    basePrice: 75,
    pricePerMile: 3.5,
    image: "executive",
    features: ["Leather Seats", "Wi-Fi", "Bottled Water", "Meet & Greet"],
  },
  {
    id: "mpv",
    name: "MPV (6-Seater)",
    description: "Perfect for families and small groups.",
    capacity: 6,
    luggage: 4,
    basePrice: 65,
    pricePerMile: 3.2,
    image: "mpv",
    features: ["Group Travel", "Extra Headroom", "Flexible Seating"],
  },
  {
    id: "mpv_plus",
    name: "Minibus (8-Seater)",
    description: "Maximum space for large groups and luggage.",
    capacity: 8,
    luggage: 8,
    basePrice: 90,
    pricePerMile: 4.5,
    image: "minibus",
    features: ["Large Group", "Conference Travel", "Ample Luggage"],
  },
];

export const POPULAR_PACKAGES = [
  { 
    id: "oxford",
    destination: "Oxford", 
    price: 95,
    image: "https://images.unsplash.com/photo-1590247625121-6c4c9586119f?q=80&w=800&auto=format&fit=crop",
    description: "Visit the historic university city. Approx 1h 30m from London."
  },
  { 
    id: "cambridge",
    destination: "Cambridge", 
    price: 110,
    image: "https://images.unsplash.com/photo-1533649536130-94f7198a2745?q=80&w=800&auto=format&fit=crop",
    description: "Explore the River Cam and colleges. Approx 1h 45m from London."
  },
  { 
    id: "bath",
    destination: "Bath", 
    price: 180,
    image: "https://images.unsplash.com/photo-1560398670-3575971a8df9?q=80&w=800&auto=format&fit=crop",
    description: "Experience the Roman Baths. Approx 2h 30m from London."
  },
  { 
    id: "brighton",
    destination: "Brighton", 
    price: 120,
    image: "https://images.unsplash.com/photo-1561571217-09d6e8574163?q=80&w=800&auto=format&fit=crop",
    description: "Enjoy the seaside and pier. Approx 1h 45m from London."
  },
  { 
    id: "stonehenge",
    destination: "Stonehenge", 
    price: 160,
    image: "https://images.unsplash.com/photo-1518182170546-0766ce6fec9e?q=80&w=800&auto=format&fit=crop",
    description: "Visit the ancient monument. Approx 2h from London."
  },
  { 
    id: "cotswolds",
    destination: "The Cotswolds", 
    price: 150,
    image: "https://images.unsplash.com/photo-1518049615560-61d0061e8884?q=80&w=800&auto=format&fit=crop",
    description: "Tour the picturesque English villages. Approx 2h from London."
  }
];

export const AIRPORTS = [
  { name: "Heathrow (LHR)", code: "LHR" },
  { name: "Gatwick (LGW)", code: "LGW" },
  { name: "Stansted (STN)", code: "STN" },
  { name: "Luton (LTN)", code: "LTN" },
  { name: "London City (LCY)", code: "LCY" },
  { name: "Southend (SEN)", code: "SEN" },
];
