import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

export type Currency = 'GBP' | 'USD' | 'EUR' | 'SAR';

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
  SAR: 4.76,
};

const SYMBOLS: Record<Currency, string> = {
  GBP: '£',
  USD: '$',
  EUR: '€',
  SAR: '﷼',
};

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<Currency>('GBP');

  // Auto-detect currency based on timezone (simple heuristic for demo)
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz.includes('America')) setCurrency('USD');
    else if (tz.includes('Riyadh') || tz.includes('Saudi')) setCurrency('SAR');
    else if (tz.includes('Europe') && !tz.includes('London')) setCurrency('EUR');
  }, []);

  const formatPrice = (amountInGBP: number) => {
    const rate = RATES[currency];
    const converted = amountInGBP * rate;
    // For SAR, usually no decimals for taxi fares, for others 2 decimals
    const digits = currency === 'SAR' ? 0 : 2;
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
