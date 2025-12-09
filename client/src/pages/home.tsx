import { Link } from "wouter";
import BookingWidget from "@/components/booking-widget";
import heroImage from '@assets/generated_images/dark_cinematic_city_street_at_night_with_light_trails.png';
import { ShieldCheck, Clock, Award, Star, Phone, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-black transform rotate-3">
              U
            </div>
            <span className="text-xl font-heading font-bold tracking-tighter text-white">
              URBAN<span className="text-primary">CAB</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Services</a>
            <a href="#fleet" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Fleet</a>
            <a href="#contact" className="text-sm font-medium text-white/70 hover:text-white transition-colors">Contact</a>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden md:block text-sm font-medium text-white">
              <Phone className="w-4 h-4 inline mr-2 text-primary" />
              020 7123 4567
            </span>
            <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white border border-white/10">
              Driver Login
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
            alt="City Night" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>

        <div className="container mx-auto px-4 relative z-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Text */}
          <div className="space-y-6 text-center lg:text-left pt-10 lg:pt-0">
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-2">
              London's Premier Service
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight">
              Arrive in <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-orange-400">
                Style & Comfort
              </span>
            </h1>
            <p className="text-lg text-white/70 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Premium minicab services for airport transfers, corporate travel, and city rides. 
              Fixed prices, professional drivers, and luxury vehicles at your fingertips.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <ShieldCheck className="w-5 h-5 text-green-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Safety First</div>
                  <div className="text-sm font-bold text-white">Vetted Drivers</div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Clock className="w-5 h-5 text-blue-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">Reliable</div>
                  <div className="text-sm font-bold text-white">On-Time Guarantee</div>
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

      {/* Features Section */}
      <section id="features" className="py-24 bg-background relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">Why Choose <span className="text-primary">UrbanCab</span>?</h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              We redefine city travel with a focus on punctuality, comfort, and transparent pricing.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Award className="w-8 h-8 text-primary" />,
                title: "Fixed Pricing",
                desc: "No hidden fees or surge pricing. The price you see is the price you pay, guaranteed."
              },
              {
                icon: <ShieldCheck className="w-8 h-8 text-primary" />,
                title: "Safe & Secure",
                desc: "All our vehicles are regularly inspected and sanitized. Drivers are fully licensed and background checked."
              },
              {
                icon: <Star className="w-8 h-8 text-primary" />,
                title: "Premium Fleet",
                desc: "From eco-friendly hybrids to luxury executive saloons, choose the perfect car for your journey."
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

      {/* Footer */}
      <footer className="py-12 bg-black border-t border-white/10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-primary rounded flex items-center justify-center font-bold text-black text-xs">
                  U
                </div>
                <span className="text-lg font-heading font-bold tracking-tighter text-white">
                  URBAN<span className="text-primary">CAB</span>
                </span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                London's most reliable minicab service. Operating 24/7/365 across the capital and major airports.
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Airport Transfers</a></li>
                <li><a href="#" className="hover:text-primary">Corporate Accounts</a></li>
                <li><a href="#" className="hover:text-primary">Event Transport</a></li>
                <li><a href="#" className="hover:text-primary">Courier Service</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Terms & Conditions</a></li>
                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary">Cookie Policy</a></li>
                <li><a href="#" className="hover:text-primary">Driver Portal</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> 123 Baker Street, London</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> 020 7123 4567</li>
                <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> bookings@urbancab.co.uk</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 text-center text-white/30 text-xs">
            © {new Date().getFullYear()} UrbanCab Ltd. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
