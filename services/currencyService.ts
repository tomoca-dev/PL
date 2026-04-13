
import { CurrencyCode, ExchangeRates } from '../types';

const API_URL = 'https://open.er-api.com/v6/latest/USD';

export const fetchExchangeRates = async (): Promise<ExchangeRates> => {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error('Failed to fetch exchange rates');
    const data = await response.json();
    return data.rates;
  } catch (error) {
    console.error('Error fetching exchange rates:', error);
    // Fallback rates (approximate as of early 2024/2025)
    return {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      JPY: 150.5,
      ETB: 56.5,
      CAD: 1.35,
      AED: 3.67,
      SAR: 3.75,
      KES: 129.0,
      NGN: 1580.0,
      CNY: 7.2,
      INR: 83.0
    };
  }
};

export const convertValue = (value: number, from: CurrencyCode, to: CurrencyCode, rates: ExchangeRates): number => {
  if (from === to) return value;
  
  // Convert to USD first (base)
  const valueInUSD = from === 'USD' ? value : value / (rates[from] || 1);
  
  // Convert to target currency
  return valueInUSD * (rates[to] || 1);
};

export const getCurrencySymbol = (code: string): string => {
  switch (code) {
    case 'USD': return '$';
    case 'EUR': return '€';
    case 'GBP': return '£';
    case 'JPY': return '¥';
    case 'ETB': return 'Br';
    case 'CAD': return 'C$';
    case 'AED': return 'د.إ';
    case 'SAR': return '﷼';
    case 'KES': return 'KSh';
    case 'NGN': return '₦';
    case 'CNY': return '¥';
    case 'INR': return '₹';
    default: return '$';
  }
};
