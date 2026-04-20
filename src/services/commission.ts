import type { ContractType } from '@/types/contract';

export interface CommissionResult {
  contractType: ContractType;
  amount: number;
  currency: string;
  commissionRate: number;
  commissionAmount: number;
  vatPercent: number;
  vatAmount: number;
  totalWithVat: number;
}

export interface CommissionRates {
  [key: string]: {
    minAmount: number;
    maxAmount: number;
    rate: number;
    minCommission: number;
    maxCommission: number;
  }[];
}

const COMMISSION_RATES: CommissionRates = {
  RENT: [
    { minAmount: 0, maxAmount: 50000000, rate: 0.5, minCommission: 500000, maxCommission: 250000 },
    { minAmount: 50000001, maxAmount: 100000000, rate: 0.45, minCommission: 250000, maxCommission: 450000 },
    { minAmount: 100000001, maxAmount: 200000000, rate: 0.4, minCommission: 450000, maxCommission: 800000 },
    { minAmount: 200000001, maxAmount: 500000000, rate: 0.35, minCommission: 800000, maxCommission: 1750000 },
    { minAmount: 500000001, maxAmount: 1000000000, rate: 0.3, minCommission: 1750000, maxCommission: 3000000 },
    { minAmount: 1000000001, maxAmount: Infinity, rate: 0.25, minCommission: 3000000, maxCommission: Infinity },
  ],
  SALE: [
    { minAmount: 0, maxAmount: 500000000, rate: 0.5, minCommission: 1000000, maxCommission: 2500000 },
    { minAmount: 500000001, maxAmount: 1000000000, rate: 0.45, minCommission: 2500000, maxCommission: 4500000 },
    { minAmount: 1000000001, maxAmount: 2000000000, rate: 0.4, minCommission: 4500000, maxCommission: 8000000 },
    { minAmount: 2000000001, maxAmount: 5000000000, rate: 0.35, minCommission: 8000000, maxCommission: 17500000 },
    { minAmount: 5000000001, maxAmount: 10000000000, rate: 0.3, minCommission: 17500000, maxCommission: 30000000 },
    { minAmount: 10000000001, maxAmount: Infinity, rate: 0.25, minCommission: 30000000, maxCommission: Infinity },
  ],
  PRE_SALE: [
    { minAmount: 0, maxAmount: 500000000, rate: 0.4, minCommission: 800000, maxCommission: 2000000 },
    { minAmount: 500000001, maxAmount: 1000000000, rate: 0.35, minCommission: 2000000, maxCommission: 3500000 },
    { minAmount: 1000000001, maxAmount: 2000000000, rate: 0.3, minCommission: 3500000, maxCommission: 6000000 },
    { minAmount: 2000000001, maxAmount: Infinity, rate: 0.25, minCommission: 6000000, maxCommission: Infinity },
  ],
  PARTNERSHIP_CONSTRUCTION: [
    { minAmount: 0, maxAmount: 5000000000, rate: 0.3, minCommission: 5000000, maxCommission: 15000000 },
    { minAmount: 5000000001, maxAmount: 10000000000, rate: 0.25, minCommission: 15000000, maxCommission: 25000000 },
    { minAmount: 10000000001, maxAmount: Infinity, rate: 0.2, minCommission: 25000000, maxCommission: Infinity },
  ],
  ASSIGNMENT: [
    { minAmount: 0, maxAmount: 500000000, rate: 0.4, minCommission: 800000, maxCommission: 2000000 },
    { minAmount: 500000001, maxAmount: 1000000000, rate: 0.35, minCommission: 2000000, maxCommission: 3500000 },
    { minAmount: 1000000001, maxAmount: Infinity, rate: 0.3, minCommission: 3500000, maxCommission: Infinity },
  ],
  LEASE_TO_OWN: [
    { minAmount: 0, maxAmount: 500000000, rate: 0.5, minCommission: 1000000, maxCommission: 2500000 },
    { minAmount: 500000001, maxAmount: 1000000000, rate: 0.45, minCommission: 2500000, maxCommission: 4500000 },
    { minAmount: 1000000001, maxAmount: Infinity, rate: 0.4, minCommission: 4500000, maxCommission: Infinity },
  ],
};

const DEFAULT_RATES = [
  { minAmount: 0, maxAmount: Infinity, rate: 0.5, minCommission: 1000000, maxCommission: Infinity },
];

const VAT_PERCENT = 9;

export function calculateCommission(
  contractType: ContractType,
  amount: number,
  currency: string = 'TOMAN'
): CommissionResult {
  const rates = COMMISSION_RATES[contractType] || DEFAULT_RATES;
  
  let rate = 0;
  let minCommission = 0;
  let maxCommission = Infinity;
  
  for (const tier of rates) {
    if (amount >= tier.minAmount && amount <= tier.maxAmount) {
      rate = tier.rate;
      minCommission = tier.minCommission;
      maxCommission = tier.maxCommission;
      break;
    }
  }
  
  if (rate === 0) {
    const lastTier = rates[rates.length - 1];
    rate = lastTier.rate;
    minCommission = lastTier.minCommission;
    maxCommission = lastTier.maxCommission;
  }
  
  const commissionAmount = Math.max(minCommission, Math.min(amount * (rate / 100), maxCommission));
  const vatAmount = commissionAmount * (VAT_PERCENT / 100);
  const totalWithVat = commissionAmount + vatAmount;
  
  return {
    contractType,
    amount,
    currency,
    commissionRate: rate,
    commissionAmount: Math.round(commissionAmount),
    vatPercent: VAT_PERCENT,
    vatAmount: Math.round(vatAmount),
    totalWithVat: Math.round(totalWithVat),
  };
}

export function formatCurrency(amount: number, currency: string = 'TOMAN'): string {
  if (currency === 'TOMAN') {
    return new Intl.NumberFormat('fa-IR', {
      style: 'currency',
      currency: 'IRR',
      maximumFractionDigits: 0,
    }).format(amount * 10);
  }
  return new Intl.NumberFormat('fa-IR', {
    style: 'currency',
    currency: 'IRR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function parseCurrency(value: string): number {
  const cleaned = value.replace(/[^\d]/g, '');
  return parseInt(cleaned, 10) || 0;
}