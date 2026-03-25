export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description?: string;
}

export interface CartItem extends Product {
  quantity: number;
  notes?: string;
}

export type PaymentMethod = 'cash' | 'visa' | 'vodafone';

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  tax: number;
  taxRate: number;
  timestamp: number;
  tableNumber?: string;
  isTakeaway?: boolean;
  paymentMethod: PaymentMethod;
}

export interface SuspendedOrder {
  id: string;
  items: CartItem[];
  timestamp: number;
  name?: string;
  tableNumber?: string;
  isTakeaway?: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'staff';
  username: string;
  password?: string;
  permissions: string[];
}

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  logo?: string;
  taxRate: number;
  currency: string;
}
