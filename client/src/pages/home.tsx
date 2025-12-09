import { Link } from "wouter";
import BookingWidget from "@/components/booking-widget";
import heroImage from '@assets/generated_images/dark_cinematic_city_street_at_night_with_light_trails.png';
import { ShieldCheck, Clock, Award, Star, Phone, Mail, MapPin, Plane, Car, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-black transform rotate-3">
              R
            </div>
            <span className="text-xl font-heading font-bold tracking-tighter text-white">
              REIGATE<span className="text-primary">EXEC</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Services</a>
            <a href="#airports" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Airports</a>
            <a href="#fleet" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Fleet</a>
            <a href="#contact" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm font-medium text-white">
              <Phone className="w-4 h-4 inline mr-2 text-primary" />
              01737 333 700
            </span>
            <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white border border-white/10">
              Web Booker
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
            alt="Reigate City Night" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>

        <div className="container mx-auto px-4 relative z-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Text */}
          <div className="space-y-6 text-center lg:text-left pt-10 lg:pt-0">
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-2">
              Serving Reigate, Redhill & Surrounding Areas
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight">
              Unbeatable <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                Local & Airport
              </span>
              <br /> Transfers
            </h1>
            <p className="text-lg text-white/70 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Reigate's most reliable minicab service. Fixed price airport transfers to Gatwick (£30*), Heathrow (£68*), and beyond. Professional drivers, premium vehicles.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Plane className="w-5 h-5 text-green-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Airport Specialists</div>
                  <div className="text-sm font-bold text-white">Flight Monitoring</div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Fixed Fares</div>
                  <div className="text-sm font-bold text-white">No Hidden Costs</div>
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

      {/* Services Grid */}
      <section id="services" className="py-24 bg-background relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">Premium Services in <span className="text-primary">Reigate & Redhill</span></h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              Whether you need a quick local run, a business trip to London, or a holiday airport transfer, we have you covered.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Plane className="w-8 h-8 text-primary" />,
                title: "Airport Transfers",
                desc: "Specialists in transfers to Gatwick, Heathrow, Stansted, Luton & City Airport. Includes free flight monitoring and meet & greet options."
              },
              {
                icon: <UserCheck className="w-8 h-8 text-primary" />,
                title: "Executive Travel",
                desc: "Mercedes E-Class vehicles for corporate travel and special occasions. Arrive in style and comfort with our VIP service."
              },
              {
                icon: <Car className="w-8 h-8 text-primary" />,
                title: "Local Minicabs",
                desc: "Reliable local taxi service for Reigate, Redhill, Merstham, and surrounding villages. Fixed prices and punctual drivers."
              }
            ].map((feature, i) => (
              <div key={i} className="p-8 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors group">
                <div className="w-14 h-14 rounded-full bg-black flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border border-white/10">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-white/60 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Airport Prices Section */}
      <section id="airports" className="py-24 bg-black/40 border-y border-white/5">
        <div className="container mx-auto px-4">
           <div className="grid lg:grid-cols-2 gap-16 items-center">
             <div className="space-y-6">
                <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">
                  Fixed Price <span className="text-primary">Airport Transfers</span>
                </h2>
                <p className="text-white/60 text-lg">
                  We offer competitive fixed fares from Reigate & Redhill to all major London airports. 
                  No meters, no surge pricing, just honest reliable quotes.
                </p>
                <ul className="space-y-4 pt-4">
                  {[
                    "Flight Monitoring included as standard",
                    "60 minutes free waiting time for airport pickups",
                    "Meet & Greet service available",
                    "Child seats available on request"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-white/80">
                      <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs">
                        <ShieldCheck className="w-3 h-3" />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
             </div>
             
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 { name: "Gatwick Airport", price: "from £30", time: "~15 mins" },
                 { name: "Heathrow Airport", price: "from £68", time: "~45 mins" },
                 { name: "London City", price: "from £95", time: "~70 mins" },
                 { name: "Stansted Airport", price: "from £105", time: "~85 mins" },
               ].map((airport, i) => (
                 <div key={i} className="flex flex-col p-6 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 transition-colors">
                   <div className="flex justify-between items-start mb-4">
                     <Plane className="w-6 h-6 text-white/40" />
                     <span className="text-xs font-mono text-white/40">{airport.time}</span>
                   </div>
                   <h3 className="text-lg font-bold text-white mb-1">{airport.name}</h3>
                   <span className="text-2xl font-bold text-primary">{airport.price}</span>
                 </div>
               ))}
             </div>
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
                  R
                </div>
                <span className="text-lg font-heading font-bold tracking-tighter text-white">
                  REIGATE<span className="text-primary">EXEC</span>
                </span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                Your local premier minicab service covering Reigate, Redhill, Horley, and all surrounding areas.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Areas Covered</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Reigate (RH2)</a></li>
                <li><a href="#" className="hover:text-primary">Redhill (RH1)</a></li>
                <li><a href="#" className="hover:text-primary">Merstham</a></li>
                <li><a href="#" className="hover:text-primary">Earlswood</a></li>
                <li><a href="#" className="hover:text-primary">Salfords</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Terms & Conditions</a></li>
                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-primary">Driver Jobs</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> High Street, Reigate, Surrey</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> 01737 333 700</li>
                <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> bookings@reigateexec.co.uk</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 text-center text-white/30 text-xs">
            © {new Date().getFullYear()} Reigate & Redhill Executive Taxis. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
