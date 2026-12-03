export type AppMode = 'student' | 'vendor' | 'queue';

export type OrderStatus =
  | 'Placed'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Collected'
  | 'Cancelled'
  | 'Rejected';

export type FoodCategory =
  | 'Hot Sips'
  | 'Beat The Heat'
  | 'Milk Shakes'
  | 'Mocktails'
  | 'Chaat Bhandar'
  | 'Tawa Prantha'
  | 'Chinese'
  | 'Power Meals'
  | 'Pizza, Pasta & Sides'
  | 'Burger & Wraps'
  | 'South Indian'
  | 'Toast & Sandwiches'
  | 'Meals & Bowls'
  | 'Wraps & Rolls'
  | 'Sandwiches'
  | 'Snacks'
  | 'Beverages'
  | 'Combos';

export interface Outlet {
  id: string;
  name: string;
  tagline: string;
  location: string;
  cuisine: string;
  isOpen: boolean;
  estimatedPrepMin: number;
  maxOrdersPerSlot: number;
  rating: number;
  accentColor: string;
  image: string;
}

export interface MenuItem {
  id: string;
  outletId: string;
  name: string;
  description: string;
  price: number;
  category: FoodCategory;
  isVeg: boolean;
  isAvailable: boolean;
  isPopular: boolean;
  prepTimeMin: number;
  image: string;
}

export interface PickupSlot {
  id: string; // e.g., "11:05"
  label: string; // e.g., "11:05 AM - 11:10 AM"
  shortLabel: string; // e.g., "11:05 AM"
  startTimestamp: number;
}

export interface CartItem {
  menuItemId: string;
  outletId: string;
  name: string;
  price: number;
  isVeg: boolean;
  image: string;
  quantity: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
}

export interface Order {
  id: string;
  token: string;
  outletId: string;
  outletName: string;
  studentName: string;
  studentId: string;
  notes?: string;
  items: OrderItem[];
  totalAmount: number;
  pickupSlotId: string;
  pickupSlotLabel: string;
  pickupTimestamp: number;
  status: OrderStatus;
  isDelayed?: boolean;
  rejectionReason?: string;
  createdAt: number;
  updatedAt: number;
}

export interface QuickBiteState {
  outlets: Outlet[];
  menuItems: MenuItem[];
  orders: Order[];
  cart: CartItem[];
  activeStudentOrderIds: string[];
  pickupSlots: PickupSlot[];
  nextTokenNumber: number;
  selectedVendorOutletId: string;
}
