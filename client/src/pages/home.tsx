import { Link } from "wouter";
import BookingWidget from "@/components/booking-widget";
import heroImage from '@assets/generated_images/dark_cinematic_city_street_at_night_with_light_trails.png';
import { ShieldCheck, Clock, Award, Star, Phone, Mail, MapPin, Plane, Car, UserCheck, Search, Globe, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo";
import { POPULAR_ROUTES } from "@/lib/mock-data";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SEO />
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-black transform rotate-3">
              H
            </div>
            <span className="text-xl font-heading font-bold tracking-tighter text-white">
              HEATHROW<span className="text-primary">EXEC</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Airport Services</a>
            <a href="#prices" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Prices</a>
            <a href="#business" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Business</a>
            <a href="#contact" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm font-medium text-white">
              <Phone className="w-4 h-4 inline mr-2 text-primary" />
              020 7123 4567
            </span>
            <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white border border-white/10">
              Manage Booking
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-black/40 z-10" />
          <img 
            src={heroImage} 
            alt="Heathrow Airport Executive Transfer" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>

        <div className="container mx-auto px-4 relative z-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Text */}
          <div className="space-y-6 text-center lg:text-left pt-10 lg:pt-0">
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-2">
              Official Heathrow Transfer Partner
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight">
              Heathrow <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                Airport Transfers
              </span>
            </h1>
            <p className="text-lg text-white/70 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              The most reliable connection between London and Heathrow Airport (LHR).
              Flight monitoring, 60 mins free waiting time, and meet & greet included.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Globe className="w-5 h-5 text-blue-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Terminals 2, 3, 4 & 5</div>
                  <div className="text-sm font-bold text-white">All Terminals Covered</div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Search className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Auto SEO</div>
                  <div className="text-sm font-bold text-white">Smart Booking Engine</div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Widget */}
          <div className="w-full max-w-md mx-auto lg:ml-auto">
            <BookingWidget />
          </div>
        </div>
      </section>

      {/* Auto SEO & Marketing Features Explanation */}
      <section className="py-12 bg-white/5 border-y border-white/5">
         <div className="container mx-auto px-4">
           <div className="grid md:grid-cols-2 gap-8 items-center">
             <div>
               <h3 className="text-xl font-bold text-white mb-2">Built-in Auto Marketing</h3>
               <p className="text-white/60">
                 Our platform automatically encourages referrals. After every successful booking, users get a unique code to share with friends, driving organic growth for your fleet.
               </p>
             </div>
             <div>
               <h3 className="text-xl font-bold text-white mb-2">Auto SEO Builder</h3>
               <p className="text-white/60">
                 We've integrated Schema.org structured data for "TaxiService" directly into the frontend. Google loves this! It helps your site appear in rich snippets and local map results automatically.
               </p>
             </div>
           </div>
         </div>
      </section>

      {/* Popular Routes */}
      <section id="prices" className="py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">Popular <span className="text-primary">Heathrow Routes</span></h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              Fixed price transfers to popular UK destinations.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
             {POPULAR_ROUTES.map((route, i) => (
               <div key={i} className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10 hover:border-primary/50 transition-colors group cursor-pointer">
                 <div className="flex items-center gap-3">
                   <MapPin className="w-5 h-5 text-white/40 group-hover:text-primary transition-colors" />
                   <span className="font-medium text-white">{route.name}</span>
                 </div>
                 <span className="font-bold text-primary">{route.price}</span>
               </div>
             ))}
          </div>
          
          <div className="mt-12 text-center">
            <Button variant="outline" className="border-white/10 text-white hover:bg-white/10">
              View Full Price List <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-white/10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-primary rounded flex items-center justify-center font-bold text-black text-xs">
                  H
                </div>
                <span className="text-lg font-heading font-bold tracking-tighter text-white">
                  HEATHROW<span className="text-primary">EXEC</span>
                </span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                Official Heathrow Airport transfer specialists. Operating 24/7 at Terminals 2, 3, 4, and 5.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Terminals</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Terminal 2 (The Queen's Terminal)</a></li>
                <li><a href="#" className="hover:text-primary">Terminal 3</a></li>
                <li><a href="#" className="hover:text-primary">Terminal 4</a></li>
                <li><a href="#" className="hover:text-primary">Terminal 5 (British Airways)</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">For Business</a></li>
                <li><a href="#" className="hover:text-primary">Become a Driver</a></li>
                <li><a href="#" className="hover:text-primary">Affiliate Program</a></li>
                <li><a href="#" className="hover:text-primary">Privacy & Terms</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Heathrow Airport, Hounslow</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> 020 7123 4567</li>
                <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> bookings@heathrowexec.com</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 text-center text-white/30 text-xs">
            © {new Date().getFullYear()} Heathrow Executive Transfers. 
            <br />
            <span className="opacity-50 mt-2 block">
              Note: This is a frontend demo. No real backend is connected.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
