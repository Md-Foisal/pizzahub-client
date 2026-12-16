export type Role = "vendor" | "customer" | "admin";
export type ItemStatus = "pending" | "approved" | "rejected" | "inactive";
export type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface VendorInfo {
  _id: string;
  name: string;
  image?: string | null;
  businessName?: string | null;
  isPremium?: boolean;
  email?: string;
}

export interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: Category;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: ItemStatus;
  wasApproved?: boolean;
  createdAt: string;
  vendor?: VendorInfo;
  ratingAvg?: number;
  ratingCount?: number;
  soldOutUntil?: string | null;
  // computed by the public menu api
  soldOut?: boolean;
}

export interface Review {
  _id: string;
  name: string;
  image?: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export type PaymentMethod = "card" | "cash";

export interface Order {
  _id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  deliveryDate: string;
  deliveryAddress: string;
  message?: string;
  status: OrderStatus;
  statusHistory?: { status: OrderStatus; at: string }[];
  price?: number;
  total?: number;
  couponCode?: string | null;
  discountPercent?: number;
  paymentMethod?: PaymentMethod;
  createdAt: string;
  item?: { itemName: string; images: string[]; price: number; category: string; location: string };
  vendor?: VendorInfo;
  customer?: { _id: string; name: string; email: string; image?: string | null };
}

export interface Transaction {
  _id: string;
  vendorId: string;
  plan: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId?: string;
  status: "pending" | "paid" | "failed" | "cancelled" | "expired";
  createdAt: string;
  vendor?: VendorInfo;
}

export interface Me {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: Role;
  isBlocked: boolean;
  businessName?: string | null;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt?: string | null;
  roleLocked?: boolean;
  cover?: string | null;
  address?: string;
  about?: string;
  createdAt?: string | null;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
}

export interface Coupon {
  _id: string;
  code: string;
  percent: number;
  active: boolean;
  expiresAt?: string | null;
  uses: number;
  createdAt: string;
}

export interface CouponCheck {
  valid: boolean;
  code: string;
  percent: number;
  price: number;
  discount: number;
  total: number;
}
