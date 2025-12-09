import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type Currency = 
  | 'GBP' | 'USD' | 'EUR' | 'AED' | 'SAR' | 'QAR' | 'KWD' | 'BHD' | 'OMR'
  | 'CNY' | 'JPY' | 'KRW' | 'INR' | 'PKR' | 'AUD' | 'NZD' | 'CAD' | 'CHF'
  | 'SEK' | 'NOK' | 'DKK' | 'PLN' | 'TRY' | 'RUB' | 'ZAR' | 'BRL' | 'MXN'
  | 'SGD' | 'HKD' | 'THB' | 'MYR' | 'IDR' | 'PHP' | 'VND' | 'EGP' | 'NGN' | 'KES';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  formatPrice: (amountInGBP: number) => string;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

const RATES: Record<Currency, number> = {
  GBP: 1,
  USD: 1.27,
  EUR: 1.17,
  AED: 4.66,
  SAR: 4.76,
  QAR: 4.62,
  KWD: 0.39,
  BHD: 0.48,
  OMR: 0.49,
  CNY: 9.12,
  JPY: 190.5,
  KRW: 1680,
  INR: 106,
  PKR: 354,
  AUD: 1.92,
  NZD: 2.09,
  CAD: 1.71,
  CHF: 1.11,
  SEK: 13.2,
  NOK: 13.5,
  DKK: 8.72,
  PLN: 5.05,
  TRY: 41.2,
  RUB: 115,
  ZAR: 23.1,
  BRL: 6.35,
  MXN: 21.8,
  SGD: 1.70,
  HKD: 9.89,
  THB: 44.5,
  MYR: 5.65,
  IDR: 20100,
  PHP: 70.8,
  VND: 31800,
  EGP: 62.5,
  NGN: 2020,
  KES: 164
};

const SYMBOLS: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  AED: 'د.إ',
  SAR: '﷼',
  QAR: '﷼',
  KWD: 'د.ك',
  BHD: 'ب.د',
  OMR: 'ر.ع',
  CNY: '¥',
  JPY: '¥',
  KRW: '₩',
  INR: '₹',
  PKR: '₨',
  AUD: 'A$',
  NZD: 'NZ$',
  CAD: 'C$',
  CHF: 'Fr',
  SEK: 'kr',
  NOK: 'kr',
  DKK: 'kr',
  PLN: 'zł',
  TRY: '₺',
  RUB: '₽',
  ZAR: 'R',
  BRL: 'R$',
  MXN: '$',
  SGD: 'S$',
  HKD: 'HK$',
  THB: '฿',
  MYR: 'RM',
  IDR: 'Rp',
  PHP: '₱',
  VND: '₫',
  EGP: '£',
  NGN: '₦',
  KES: 'KSh'
};

const NO_DECIMAL_CURRENCIES: Currency[] = ['JPY', 'KRW', 'IDR', 'VND', 'KES', 'NGN'];

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('GBP');

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz.includes('America/New') || tz.includes('America/Los') || tz.includes('America/Chicago')) setCurrency('USD');
    else if (tz.includes('Riyadh')) setCurrency('SAR');
    else if (tz.includes('Dubai')) setCurrency('AED');
    else if (tz.includes('Europe') && !tz.includes('London')) setCurrency('EUR');
    else if (tz.includes('Shanghai') || tz.includes('Beijing')) setCurrency('CNY');
    else if (tz.includes('Sydney') || tz.includes('Melbourne')) setCurrency('AUD');
    else if (tz.includes('Tokyo')) setCurrency('JPY');
    else if (tz.includes('Seoul')) setCurrency('KRW');
    else if (tz.includes('Kolkata') || tz.includes('Mumbai')) setCurrency('INR');
  }, []);

  const formatPrice = (amountInGBP: number) => {
    const rate = RATES[currency];
    const converted = amountInGBP * rate;
    const digits = NO_DECIMAL_CURRENCIES.includes(currency) ? 0 : 2;
    return `${SYMBOLS[currency]}${converted.toFixed(digits)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice, symbol: SYMBOLS[currency] }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
