import type { OrderStatus, Product } from '../types';

export interface CategoryMeta {
  name: string;
  tagline: string;
  fallbackImage: string;
  badgeClass: string;
}

export const PRODUCE_CATEGORIES: CategoryMeta[] = [
  {
    name: 'Vegetables',
    tagline: 'Leafy greens, tomatoes & daily staples',
    fallbackImage: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=900&q=80',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
  {
    name: 'Fruits',
    tagline: 'Seasonal orchard harvests & tropical picks',
    fallbackImage: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=900&q=80',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  {
    name: 'Cereals',
    tagline: 'Clean grains, maize, beans & dry staples',
    fallbackImage: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=900&q=80',
    badgeClass: 'bg-yellow-50 text-yellow-800 border-yellow-200/80',
  },
  {
    name: 'Tubers',
    tagline: 'Farm-fresh potatoes, sweet potatoes & roots',
    fallbackImage: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=900&q=80',
    badgeClass: 'bg-stone-100 text-stone-700 border-stone-200/80',
  },
];

const CATEGORY_MAP = new Map(
  PRODUCE_CATEGORIES.map((item) => [item.name.toLowerCase(), item]),
);

const DEFAULT_FALLBACK_IMAGE = PRODUCE_CATEGORIES[0].fallbackImage;

/** Returns a category-matched fallback image URL for a produce category. */
export function getCategoryFallbackImage(category?: string): string {
  if (!category) return DEFAULT_FALLBACK_IMAGE;
  return CATEGORY_MAP.get(category.toLowerCase())?.fallbackImage ?? DEFAULT_FALLBACK_IMAGE;
}

/** Returns the best image URL for a product, falling back by category. */
export function getProductImage(product: Pick<Product, 'imageUrl' | 'category'>): string {
  const custom = product.imageUrl?.trim();
  return custom || getCategoryFallbackImage(product.category);
}

/** Returns Tailwind pill classes tailored to the produce category. */
export function getCategoryBadgeClass(category?: string): string {
  if (!category) return 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
  return CATEGORY_MAP.get(category.toLowerCase())?.badgeClass ?? 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
}

/** Formats a numeric value in Kenyan Shillings without trailing decimals for whole numbers. */
export function formatKes(amount: string | number): string {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'KSh 0';
  return `KSh ${num.toLocaleString('en-KE', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Formats a listing timestamp into a compact recency label. */
export function formatListingAge(iso?: string): string {
  if (!iso) return 'Fresh harvest';
  const created = new Date(iso);
  if (Number.isNaN(created.getTime())) return 'Fresh harvest';

  const diffDays = Math.floor((Date.now() - created.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Listed today';
  if (diffDays === 1) return 'Listed yesterday';
  if (diffDays < 7) return `Listed ${diffDays}d ago`;
  return created.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
}

/** Builds 1–2 uppercase initials from a farmer or user name. */
export function getInitials(name?: string): string {
  if (!name?.trim()) return 'MK';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const ORDER_STATUS_META: Record<OrderStatus, { label: string; className: string }> = {
  PENDING: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  CONFIRMED: {
    label: 'Confirmed',
    className: 'bg-blue-100 text-blue-900 border-blue-300',
  },
  READY: {
    label: 'Ready for pickup',
    className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  COMPLETED: {
    label: 'Completed',
    className: 'bg-emerald-100 text-emerald-950 border-emerald-300',
  },
  CANCELLED: {
    label: 'Cancelled',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

/** Returns a human-friendly label and Tailwind badge classes for an order status. */
export function getOrderStatusMeta(status: OrderStatus) {
  return ORDER_STATUS_META[status] ?? {
    label: status,
    className: 'bg-stone-100 text-stone-700 border-stone-200',
  };
}

/** Formats an ISO timestamp into a concise readable date. */
export function formatShortDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-KE', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
