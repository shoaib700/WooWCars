import { Link } from "wouter";
import BookingWidget from "@/components/booking-widget";
import heroImage from '@assets/generated_images/luxury_car_with_london_landmarks_background.png';
import { ShieldCheck, Clock, Award, Star, Phone, Mail, MapPin, Plane, Car, UserCheck, Search, Globe, ChevronRight, Luggage, Map, Calculator, Languages, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEO } from "@/components/seo";
import { POPULAR_PACKAGES, AIRPORTS, VEHICLES } from "@/lib/mock-data";
import { useState } from "react";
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
