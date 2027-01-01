import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { BusinessCategory, OrderStatus } from '@/types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUGX(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `UGX ${new Intl.NumberFormat('en-UG', {
    maximumFractionDigits: 0,
  }).format(Math.round(safe))}`;
}

export function formatNumber(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-UG', {
    maximumFractionDigits: 2,
  }).format(safe);
}

const NYN_MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mac',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Oga',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export function formatDate(iso: string, locale: 'en' | 'nyn' = 'en'): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  if (locale === 'nyn') {
    const day = date.getUTCDate();
    const month = NYN_MONTHS_SHORT[date.getUTCMonth()] ?? 'Jan';
    const year = date.getUTCFullYear();
    return `${day} ${month} ${year}`;
  }
  return new Intl.DateTimeFormat('en-UG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 72);
}

export function sanitizeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildWhatsAppLink(
  phone: string | null | undefined,
  message: string
): string | null {
  if (!phone) return null;
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.length < 9) return null;
  const normalized = digits.startsWith('0')
    ? `256${digits.slice(1)}`
    : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export const BUSINESS_CATEGORY_LABELS: Record<BusinessCategory, string> = {
  agricultural_supplier: 'Agricultural Supplier',
  grocery_shop: 'Grocery Shop',
  restaurant: 'Restaurant',
  hotel: 'Hotel',
  guest_house: 'Guest House',
  tour_operator: 'Tour Operator',
  transport: 'Transport',
  agricultural_inputs: 'Agricultural Inputs',
  other: 'Local Enterprise',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending seller review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  processing: 'Preparing order',
  ready_for_collection: 'Ready for collection',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
