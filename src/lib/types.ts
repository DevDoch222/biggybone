export type BookingStatus = "pending" | "confirmed" | "checked_in" | "checked_out" | "cancelled";
export type OrderStatus = "new" | "confirmed" | "out_for_delivery" | "delivered" | "cancelled";
export type Role = "owner" | "staff";
export type PaymentStatus = "unpaid" | "deposit" | "paid";
export type BookingSpecies = "dog" | "cat" | "rabbit" | "hamster" | "mixed";
export type StoredPetLine = { rateId: string; count: number; unit: number };

export type BookingRow = {
  id: string;
  ref: string;
  status: BookingStatus;
  service: "boarding" | "daycare";
  suite_id: string | null;
  check_in: string;
  check_out: string;
  pets: number;
  pet_lines: StoredPetLine[];
  food: "ours" | "own";
  pet_name: string;
  species: BookingSpecies;
  breed: string | null;
  age: string | null;
  size: string | null;
  notes: string | null;
  owner_name: string;
  email: string;
  phone: string;
  add_ons: string[];
  total: number;
  discount: number;
  deposit: number;
  payment: PaymentStatus;
  staff_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  price: number;
  compare_at_price: number | null;
  stock: number;
  low_stock_at: number;
  image_url: string | null;
  active: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderItem = { product_id: string; slug: string; name: string; price: number; qty: number; image_url: string | null };

export type OrderRow = {
  id: string;
  ref: string;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  email: string | null;
  delivery_method: "pickup" | "delivery";
  address: string | null;
  notes: string | null;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  staff_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type MessageRow = {
  id: string;
  ticket: string;
  name: string;
  email: string;
  phone: string | null;
  topic: string | null;
  message: string;
  handled: boolean;
  created_at: string;
};

export type ActivityRow = {
  id: number;
  actor_name: string;
  action: string;
  entity: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export const bookingStatusLabel: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  checked_in: "Checked in",
  checked_out: "Checked out",
  cancelled: "Cancelled",
};

export const paymentLabel: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  deposit: "Deposit paid",
  paid: "Paid in full",
};

export const orderStatusLabel: Record<OrderStatus, string> = {
  new: "New",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};
