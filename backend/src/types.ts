export type Role = 'customer' | 'admin';

export interface User {
  id: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
}

export interface AuthTokenPayload {
  id: string;
  email: string;
  role: Role;
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface VehicleInput {
  make: string;
  model: string;
  category: string;
  price: number;
  quantity: number;
  image_url?: string | null;
}

export interface VehicleSearchQuery {
  make?: string;
  model?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface Purchase {
  id: string;
  user_id: string;
  vehicle_id: string | null;
  make: string;
  model: string;
  price: number;
  quantity: number;
  created_at: string;
}

