import { Link } from "wouter";
import BookingWidget from "@/components/booking-widget";
import heroImage from '@assets/generated_images/luxury_car_with_london_landmarks_background.png';
import { ShieldCheck, Clock, Award, Star, Phone, Mail, MapPin, Plane, Car, UserCheck, Search, Globe, ChevronRight, Luggage, Map, Calculator, Languages, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo";
import { POPULAR_PACKAGES, AIRPORTS, VEHICLES } from "@/lib/mock-data";
import { useState, FormEvent } from "react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { useCurrency, Currency } from "@/lib/currency-context";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// Vehicle Images
import saloonImg from '@assets/generated_images/modern_white_saloon_car_side_profile_studio_shot.png';
import estateImg from '@assets/generated_images/modern_estate_car_side_profile_studio_shot.png';
import executiveImg from '@assets/generated_images/luxury_executive_black_car_side_profile_studio_shot.png';
import mpvImg from '@assets/generated_images/silver_mpv_6_seater_side_profile_studio_shot.png';
import minibusImg from '@assets/generated_images/black_8_seater_minibus_side_profile_studio_shot.png';

// Import attraction images
import londonEyeImg from '@assets/stock_images/london_eye_iconic_vi_c8af0ee3.jpg';
import towerBridgeImg from '@assets/stock_images/tower_bridge_london__d1f421a2.jpg';
import bigBenImg from '@assets/stock_images/big_ben_and_westmins_c46f9e8d.jpg';
import buckinghamImg from '@assets/stock_images/buckingham_palace_lo_c8826afc.jpg';

// Tour destination images
import oxfordImg from '@assets/stock_images/oxford_university_hi_fc13f9eb.jpg';
import cambridgeImg from '@assets/stock_images/cambridge_university_a74c9662.jpg';
import bathImg from '@assets/stock_images/bath_roman_baths_eng_eacb3417.jpg';
import brightonImg from '@assets/stock_images/brighton_beach_pier__6155705b.jpg';
import stonehengeImg from '@assets/stock_images/stonehenge_ancient_m_f440724f.jpg';
import cotswoldsImg from '@assets/stock_images/cotswolds_english_co_8dbc2eea.jpg';

const vehicleImages: Record<string, string> = {
  saloon: saloonImg,
  estate: estateImg,
  executive: executiveImg,
  mpv: mpvImg,
  minibus: minibusImg
};

const tourImages: Record<string, string> = {
  oxford: oxfordImg,
  cambridge: cambridgeImg,
  bath: bathImg,
  brighton: brightonImg,
  stonehenge: stonehengeImg,
  cotswolds: cotswoldsImg
};

const ATTRACTIONS = [
  { name: "London Eye", image: londonEyeImg },
  { name: "Tower Bridge", image: towerBridgeImg },
  { name: "Big Ben", image: bigBenImg },
  { name: "Buckingham Palace", image: buckinghamImg },
];

export default function Home() {
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const { t, i18n } = useTranslation();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { toast } = useToast();
  
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'booking',
    message: ''
  });
  const [contactSubmitting, setContactSubmitting] = useState(false);

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactSubmitting(true);
    
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      
      if (!response.ok) throw new Error('Failed to send message');
      
      toast({
        title: "Message Sent!",
        description: "We'll get back to you as soon as possible."
      });
      
      setContactForm({ name: '', email: '', phone: '', subject: 'booking', message: '' });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setContactSubmitting(false);
    }
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden" dir={i18n.language === 'ar' ? 'rtl' : 'ltr'}>
      <SEO />
      
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/5 bg-black/50 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-black transform rotate-3">
              LTN
            </div>
            <span className="text-xl font-heading font-bold tracking-tighter text-white">
              LONDON<span className="text-primary">TRANSFER</span>NETWORK
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <a href="#airports" className="text-sm font-medium text-white/70 hover:text-white transition-colors">{t('nav.airports')}</a>
            <a href="#tours" className="text-sm font-medium text-white/70 hover:text-white transition-colors">{t('nav.tours')}</a>
            <a href="#fleet" className="text-sm font-medium text-white/70 hover:text-white transition-colors">{t('nav.fleet')}</a>
            <a href="#contact" className="text-sm font-medium text-white/70 hover:text-white transition-colors">{t('nav.contact')}</a>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2">
              {/* Currency Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-white/70 hover:text-white">
                    {currency}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-black/90 border-white/10 text-white max-h-80 overflow-y-auto">
                  <DropdownMenuItem onClick={() => setCurrency('GBP')}>🇬🇧 GBP (£) British Pound</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('USD')}>🇺🇸 USD ($) US Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('EUR')}>🇪🇺 EUR (€) Euro</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('AED')}>🇦🇪 AED (د.إ) UAE Dirham</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('SAR')}>🇸🇦 SAR (﷼) Saudi Riyal</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('QAR')}>🇶🇦 QAR (﷼) Qatari Riyal</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('KWD')}>🇰🇼 KWD (د.ك) Kuwaiti Dinar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('BHD')}>🇧🇭 BHD (ب.د) Bahraini Dinar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('OMR')}>🇴🇲 OMR (ر.ع) Omani Rial</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('CNY')}>🇨🇳 CNY (¥) Chinese Yuan</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('JPY')}>🇯🇵 JPY (¥) Japanese Yen</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('KRW')}>🇰🇷 KRW (₩) Korean Won</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('INR')}>🇮🇳 INR (₹) Indian Rupee</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('PKR')}>🇵🇰 PKR (₨) Pakistani Rupee</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('AUD')}>🇦🇺 AUD (A$) Australian Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('NZD')}>🇳🇿 NZD (NZ$) New Zealand Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('CAD')}>🇨🇦 CAD (C$) Canadian Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('CHF')}>🇨🇭 CHF (Fr) Swiss Franc</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('SEK')}>🇸🇪 SEK (kr) Swedish Krona</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('NOK')}>🇳🇴 NOK (kr) Norwegian Krone</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('DKK')}>🇩🇰 DKK (kr) Danish Krone</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('PLN')}>🇵🇱 PLN (zł) Polish Zloty</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('TRY')}>🇹🇷 TRY (₺) Turkish Lira</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('RUB')}>🇷🇺 RUB (₽) Russian Ruble</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('ZAR')}>🇿🇦 ZAR (R) South African Rand</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('BRL')}>🇧🇷 BRL (R$) Brazilian Real</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('MXN')}>🇲🇽 MXN ($) Mexican Peso</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('SGD')}>🇸🇬 SGD (S$) Singapore Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('HKD')}>🇭🇰 HKD (HK$) Hong Kong Dollar</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('THB')}>🇹🇭 THB (฿) Thai Baht</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('MYR')}>🇲🇾 MYR (RM) Malaysian Ringgit</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('IDR')}>🇮🇩 IDR (Rp) Indonesian Rupiah</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('PHP')}>🇵🇭 PHP (₱) Philippine Peso</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('VND')}>🇻🇳 VND (₫) Vietnamese Dong</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('EGP')}>🇪🇬 EGP (£) Egyptian Pound</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('NGN')}>🇳🇬 NGN (₦) Nigerian Naira</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrency('KES')}>🇰🇪 KES (KSh) Kenyan Shilling</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Language Selector */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-white/70 hover:text-white gap-1">
                    <Languages className="w-4 h-4" />
                    <span className="uppercase font-medium">{i18n.language.substring(0, 2)}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-black/90 border-white/10 text-white max-h-80 overflow-y-auto">
                  <DropdownMenuItem onClick={() => changeLanguage('en')}>🇬🇧 English</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('ar')}>🇸🇦 العربية (Arabic)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('fr')}>🇫🇷 Français (French)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('de')}>🇩🇪 Deutsch (German)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('es')}>🇪🇸 Español (Spanish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('zh')}>🇨🇳 中文 (Chinese)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('pt')}>🇵🇹 Português (Portuguese)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('it')}>🇮🇹 Italiano (Italian)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('nl')}>🇳🇱 Nederlands (Dutch)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('ru')}>🇷🇺 Русский (Russian)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('ja')}>🇯🇵 日本語 (Japanese)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('ko')}>🇰🇷 한국어 (Korean)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('hi')}>🇮🇳 हिन्दी (Hindi)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('tr')}>🇹🇷 Türkçe (Turkish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('pl')}>🇵🇱 Polski (Polish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('sv')}>🇸🇪 Svenska (Swedish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('no')}>🇳🇴 Norsk (Norwegian)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('da')}>🇩🇰 Dansk (Danish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('fi')}>🇫🇮 Suomi (Finnish)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('el')}>🇬🇷 Ελληνικά (Greek)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('th')}>🇹🇭 ไทย (Thai)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('vi')}>🇻🇳 Tiếng Việt (Vietnamese)</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('id')}>🇮🇩 Bahasa Indonesia</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => changeLanguage('ms')}>🇲🇾 Bahasa Melayu (Malay)</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            <Button 
              size="sm" 
              className="bg-primary text-black hover:bg-primary/90 font-bold"
              onClick={() => document.getElementById('booking-widget')?.scrollIntoView({ behavior: 'smooth' })}
            >
              {t('nav.book')}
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
            alt="London Executive Transfer" 
            className="w-full h-full object-cover opacity-80"
          />
        </div>

        <div className="container mx-auto px-4 relative z-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Hero Text */}
          <div className="space-y-6 text-center lg:text-left pt-10 lg:pt-0">
            <div className="inline-block px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-2">
              {t('hero.subtitle')}
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold text-white leading-tight">
              {t('hero.title')}
            </h1>
            <p className="text-lg text-white/70 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {t('hero.desc')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Globe className="w-5 h-5 text-blue-400" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">{t('hero.coverage')}</div>
                  <div className="text-sm font-bold text-white">{t('hero.all_uk')}</div>
                </div>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 backdrop-blur-sm border border-white/10">
                <Calculator className="w-5 h-5 text-primary" />
                <div className="text-left">
                  <div className="text-xs text-white/40 uppercase">{t('hero.pricing')}</div>
                  <div className="text-sm font-bold text-white">{t('hero.quote')}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Widget */}
          <div id="booking-widget" className="w-full max-w-md mx-auto lg:ml-auto">
            <BookingWidget />
          </div>
        </div>
      </section>

      {/* Top London Attractions (NEW) */}
      <section className="py-12 bg-black border-y border-white/5">
        <div className="container mx-auto px-4">
           <div className="text-center mb-10">
             <h2 className="text-2xl font-heading font-bold text-white mb-2">{t('attractions.title')}</h2>
             <p className="text-white/50">{t('attractions.desc')}</p>
           </div>
           <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
             {ATTRACTIONS.map((attr, i) => (
               <div key={i} className="group relative rounded-xl overflow-hidden aspect-[4/3]">
                 <img src={attr.image} alt={attr.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
                   <span className="text-white font-bold text-sm">{attr.name}</span>
                 </div>
               </div>
             ))}
           </div>
        </div>
      </section>

      {/* Airport Coverage Section */}
      <section id="airports" className="py-24 bg-white/5 border-b border-white/5 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">{t('airports.title')}</h2>
            <p className="text-white/50 max-w-2xl mx-auto">
              {t('airports.desc')}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {AIRPORTS.map((airport, i) => (
              <div key={i} className="flex flex-col items-center justify-center p-6 rounded-xl bg-black/40 border border-white/10 hover:border-primary/50 hover:bg-white/5 transition-all group cursor-pointer text-center h-32">
                <Plane className="w-8 h-8 text-white/40 group-hover:text-primary mb-3 transition-colors" />
                <h3 className="font-bold text-white text-sm">{airport.name}</h3>
                <span className="text-xs text-white/40 mt-1">{airport.code}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fleet Preview (NEW) */}
      <section id="fleet" className="py-24 bg-background border-b border-white/5">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">{t('fleet.title')}</h2>
            <p className="text-white/50 max-w-2xl mx-auto">{t('fleet.desc')}</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VEHICLES.map((vehicle) => (
              <div key={vehicle.id} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-primary/50 transition-all hover:-translate-y-1 duration-300 group">
                <div className="h-48 mb-6 bg-gradient-to-br from-white/5 to-transparent rounded-xl flex items-center justify-center p-4 relative overflow-hidden">
                  <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-xs font-bold text-white uppercase tracking-wider">
                    {vehicle.type}
                  </div>
                  <img src={vehicleImages[vehicle.image]} alt={vehicle.name} className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-500" />
                </div>
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">{vehicle.name}</h3>
                    <p className="text-primary font-bold text-lg">{formatPrice(vehicle.basePrice)} <span className="text-xs text-white/40 font-normal">est. base</span></p>
                  </div>
                </div>
                
                <p className="text-white/60 text-sm mb-6 line-clamp-2 min-h-[40px]">{vehicle.description}</p>
                
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="flex items-center gap-3 bg-white/5 p-2 rounded-lg border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/40 uppercase font-bold">Passengers</span>
                      <span className="text-sm font-bold text-white">Up to {vehicle.capacity}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 bg-white/5 p-2 rounded-lg border border-white/5">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                      <Luggage className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-white/40 uppercase font-bold">Luggage</span>
                      <span className="text-sm font-bold text-white">{vehicle.luggage} Bags</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full bg-white/10 hover:bg-primary hover:text-black text-white border border-white/10 transition-colors" onClick={() => document.getElementById('booking-widget')?.scrollIntoView({ behavior: 'smooth' })}>
                  Book This Vehicle
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* UK Tour Packages */}
      <section id="tours" className="py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="space-y-4">
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-white">{t('tours.title')}</h2>
              <p className="text-white/50 max-w-2xl">
                {t('tours.desc')}
              </p>
            </div>
            <Button variant="outline" className="border-white/10 text-white hover:bg-white/10">
              {t('tours.view_all')} <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
             {POPULAR_PACKAGES.map((pkg, i) => (
               <div key={i} className="group rounded-2xl overflow-hidden border border-white/10 bg-white/5 hover:border-primary/50 transition-all">
                 <div className="h-48 overflow-hidden relative">
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10" />
                   <img 
                     src={tourImages[pkg.id] || pkg.image} 
                     alt={pkg.destination} 
                     className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                   />
                   <div className="absolute bottom-4 left-4 z-20">
                     <h3 className="text-xl font-bold text-white">{pkg.destination}</h3>
                   </div>
                   <div className="absolute top-4 right-4 z-20 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full">
                     {t('tours.from')} {formatPrice(pkg.price)}
                   </div>
                 </div>
                 <div className="p-6">
                   <p className="text-white/60 text-sm mb-4 line-clamp-2">{pkg.description}</p>
                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2 text-xs text-white/40">
                       <Clock className="w-3 h-3" /> {t('tours.day_trip')}
                     </div>
                     <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white">
                       {t('tours.view_details')}
                     </Button>
                   </div>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-black/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
              Contact Us
            </h2>
            <p className="text-white/60 max-w-2xl mx-auto">
              Have questions? Get in touch with our team. We're available 24/7 to assist with your booking.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
            {/* Contact Info */}
            <div className="space-y-8">
              <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                <h3 className="text-xl font-bold text-white mb-6">Get In Touch</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Phone (24/7)</p>
                      <p className="text-white/60">+44 20 7123 4567</p>
                      <p className="text-white/60">+44 7700 900123</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Email</p>
                      <p className="text-white/60">bookings@londontransfernetwork.com</p>
                      <p className="text-white/60">support@londontransfernetwork.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Office Address</p>
                      <p className="text-white/60">123 Fleet Street</p>
                      <p className="text-white/60">London, EC4A 2BB</p>
                      <p className="text-white/60">United Kingdom</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white font-medium">Operating Hours</p>
                      <p className="text-white/60">24 Hours / 7 Days a Week</p>
                      <p className="text-white/60">Airport transfers available any time</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Social Links */}
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white/60 hover:bg-primary hover:text-black transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white/60 hover:bg-primary hover:text-black transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.174-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white/60 hover:bg-primary hover:text-black transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center text-white/60 hover:bg-primary hover:text-black transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                </a>
              </div>
            </div>
            
            {/* Contact Form */}
            <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
              <h3 className="text-xl font-bold text-white mb-6">Send Us a Message</h3>
              <form className="space-y-4" onSubmit={handleContactSubmit}>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Your Name</label>
                    <input
                      type="text"
                      required
                      value={contactForm.name}
                      onChange={(e) => setContactForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:border-primary/50 focus:outline-none"
                      placeholder="John Smith"
                      data-testid="input-contact-name"
                    />
                  </div>
                  <div>
                    <label className="block text-white/60 text-sm mb-2">Email Address</label>
                    <input
                      type="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:border-primary/50 focus:outline-none"
                      placeholder="john@example.com"
                      data-testid="input-contact-email"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-white/60 text-sm mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm(f => ({ ...f, phone: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:border-primary/50 focus:outline-none"
                    placeholder="+44 7700 900000"
                    data-testid="input-contact-phone"
                  />
                </div>
                <div>
                  <label className="block text-white/60 text-sm mb-2">Subject</label>
                  <select
                    value={contactForm.subject}
                    onChange={(e) => setContactForm(f => ({ ...f, subject: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white focus:border-primary/50 focus:outline-none"
                    data-testid="select-contact-subject"
                  >
                    <option value="booking" className="bg-zinc-900">Booking Enquiry</option>
                    <option value="quote" className="bg-zinc-900">Get a Quote</option>
                    <option value="corporate" className="bg-zinc-900">Corporate Accounts</option>
                    <option value="feedback" className="bg-zinc-900">Feedback</option>
                    <option value="other" className="bg-zinc-900">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-white/60 text-sm mb-2">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm(f => ({ ...f, message: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white placeholder:text-white/40 focus:border-primary/50 focus:outline-none resize-none"
                    placeholder="How can we help you?"
                    data-testid="textarea-contact-message"
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={contactSubmitting}
                  className="w-full bg-primary text-black hover:bg-primary/90 font-bold py-3"
                  data-testid="button-contact-submit"
                >
                  {contactSubmitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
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
                  LTN
                </div>
                <span className="text-lg font-heading font-bold tracking-tighter text-white">
                  LONDON<span className="text-primary">TRANSFER</span>
                </span>
              </div>
              <p className="text-white/40 text-sm leading-relaxed">
                {t('footer.desc')}
              </p>
            </div>
            
            <div>
              <h4 className="text-white font-bold mb-4">{t('footer.airports')}</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Heathrow Transfer</a></li>
                <li><a href="#" className="hover:text-primary">Gatwick Transfer</a></li>
                <li><a href="#" className="hover:text-primary">Stansted Transfer</a></li>
                <li><a href="#" className="hover:text-primary">Luton Transfer</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">{t('footer.tours')}</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li><a href="#" className="hover:text-primary">Oxford Tour</a></li>
                <li><a href="#" className="hover:text-primary">Bath & Stonehenge</a></li>
                <li><a href="#" className="hover:text-primary">Cotswolds Day Trip</a></li>
                <li><a href="#" className="hover:text-primary">Harry Potter Tour</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-bold mb-4">{t('footer.contact')}</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> London, UK</li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> 020 7123 4567</li>
                <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-primary" /> bookings@londontransfernetwork.com</li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-white/10 text-center text-white/30 text-xs">
            © {new Date().getFullYear()} London Transfer Network. {t('footer.rights')}
          </div>
        </div>
      </footer>
    </div>
  );
}
