export type OrderStatus =
  | 'Pending'
  | 'Processing'
  | 'Packing & Shipping'
  | 'Courier Pickup'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'Bank Transfer / Raast' | 'Showroom Pickup';

export type CourierName = 'TCS' | 'Leopards' | 'M&P' | 'Trax' | 'PostEx' | 'Pak Post' | 'Self Rider';

export type StorePage =
  | 'home'
  | 'shop'
  | 'flash-sale'
  | 'shops'
  | 'seller-shop'
  | 'offers'
  | 'about'
  | 'contact'
  | 'support'
  | 'product';

export type ApprovalStatus = 'Approved' | 'Pending Approval' | 'Rejected';

export type SellerStatus = 'Approved' | 'Pending Verification' | 'Suspended';

export interface Seller {
  id: string;
  shopName: string;
  slug: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  tagline: string;
  about: string;
  rating: number;
  totalOrdersCount: number;
  commissionRate: number; // % override or platform default
  status: SellerStatus;
  joinedAt: string;
  refundsDeduction: number;
  payoutAccount: string;
  isOfficial?: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  sku: string;
  sellerId: string;
  sellerName: string;
  approvalStatus: ApprovalStatus;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  stock: number;
  soldCount: number;
  featured: boolean;
  isFlashSale?: boolean;
  isNewArrival?: boolean;
  tag?: string;
  image: string;
  gallery?: string[];
  variants: string[];
  specs: { label: string; value: string }[];
  description: string;
  reviews?: ProductReview[];
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  accentColor: string;
  featured: boolean;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  sellerId: string;
  sellerName: string;
  name: string;
  sku: string;
  variant: string;
  price: number;
  quantity: number;
  image: string;
}

export interface SubOrder {
  id: string;
  subOrderNumber: string; // e.g. "Sub Order #1"
  parentOrderId: string;
  sellerId: string;
  sellerName: string;
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  subtotal: number;
  commissionRate: number;
  commissionAmount: number;
  sellerEarning: number;
  status: OrderStatus;
  courier: CourierName;
  trackingNumber: string;
  createdAt: string;
  items: OrderItem[];
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  city: string;
  address: string;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
  subOrders: SubOrder[];
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export interface PromoCode {
  id: string;
  code: string;
  description: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
  usageCount: number;
}

export interface PayoutRequest {
  id: string;
  sellerId: string;
  sellerName: string;
  amount: number;
  method: string;
  accountDetails: string;
  status: 'Pending' | 'Approved' | 'Released' | 'Rejected';
  requestedAt: string;
  releasedAt?: string;
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  subOrderId: string;
  sellerId: string;
  sellerName: string;
  customerName: string;
  productName: string;
  reason: string;
  refundAmount: number;
  status: 'Pending' | 'Approved' | 'Refunded' | 'Rejected';
  createdAt: string;
}

export type TicketCategory =
  | 'Order Issues'
  | 'Payment Issues'
  | 'Delivery Issues'
  | 'Product Complaints'
  | 'Return / Refund'
  | 'Seller Complaints'
  | 'General Inquiries';

export interface TicketMessage {
  id: string;
  senderRole: 'Customer' | 'Seller' | 'Admin';
  senderName: string;
  body: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: TicketCategory;
  requesterName: string;
  requesterPhone: string;
  requesterEmail: string;
  requesterRole: 'Customer' | 'Seller';
  relatedOrderId?: string;
  assignedTo: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  messages: TicketMessage[];
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Super Admin' | 'Operations Manager' | 'Seller Compliance' | 'Support Lead';
  permissions: string[];
  active: boolean;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  email: string;
  phone: string;
  landline: string;
  address: string;
  hours: string;
  defaultCommissionRate: number;
  freeShippingThreshold: number;
  standardShippingFee: number;
  codEnabled: boolean;
  seoTitle: string;
  seoDescription: string;
}

export interface RevenuePoint {
  label: string;
  revenue: number;
  orders: number;
}
