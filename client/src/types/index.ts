export type UserRole = 'FARMER' | 'BUYER' | 'ADMIN';
export interface User { id: string; name: string; email: string; role: UserRole; location?: string | null; }
export interface Product {
  id: string;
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
export interface MarketPrice { id: string; crop: string; market: string; county: string; price: string | number; unit: string; recordedAt: string; }
