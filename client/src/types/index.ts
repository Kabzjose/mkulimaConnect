export type UserRole = 'FARMER' | 'BUYER' | 'ADMIN';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location?: string | null;
  phone?: string | null;
}

export interface Product {
  id: string;
  farmerId?: string;
  name: string;
  description?: string | null;
  category: string;
  price: string | number;
  quantity: string | number;
  unit: string;
  location: string;
  imageUrl?: string | null;
  status?: 'ACTIVE' | 'SOLD_OUT' | 'INACTIVE';
  createdAt?: string;
  farmer?: { id: string; name: string; location?: string | null };
}

export interface Order {
  id: string;
  buyerId: string;
  farmerId: string;
  productId: string;
  quantity: string | number;
  unitPrice: string | number;
  totalPrice: string | number;
  status: OrderStatus;
  createdAt: string;
  product?: Product;
  buyer?: { id: string; name: string; phone?: string | null };
  farmer?: { id: string; name: string; phone?: string | null };
}

export interface Review {
  id: string;
  buyerId: string;
  farmerId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
  buyer?: { name: string };
}

export interface DashboardMetrics {
  products?: number;
  orders: number;
  completedSalesKes?: string | number;
  totalSpendKes?: string | number;
}

export interface MarketPrice {
  id: string;
  crop: string;
  market: string;
  county: string;
  price: string | number;
  unit: string;
  recordedAt: string;
}
