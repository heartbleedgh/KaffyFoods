export type ProductStatus = 'published' | 'draft' | 'archived';

export type ProductVisualVariant =
  | 'shito-small'
  | 'shito-medium'
  | 'shito-large'
  | 'spice-suya'
  | 'spice-ginger'
  | 'spice-banku'
  | 'food-groundnut'
  | 'food-koko'
  | 'food-waakye';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  enabled: boolean;
  displayOrder: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  price: number;
  discountPrice?: number | null;
  weightLabel: string;
  visualVariant: ProductVisualVariant;
  description: string;
  ingredients: string;
  allergens: string;
  storageInstructions: string;
  shelfLife: string;
  heatLevel?: 'Mild' | 'Medium' | 'Hot' | 'None';
  featured: boolean;
  displayOrder: number;
  inStock: boolean;
  status: ProductStatus;
  imagePath?: string; // Optional genuine product photograph in public/assets/products.
  seoTitle: string;
  seoDescription: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  areas: string;
  fee: number;
  estimatedTime: string;
  enabled: boolean;
}

export interface BagItem {
  productId: string;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Out for delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Partially paid' | 'Paid' | 'Refunded';

export interface OrderLineItem {
  productId: string;
  productName: string;
  weightLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface AttributionData {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  fbclid: string;
  landingPage: string;
  referrer: string;
  deviceType: 'Mobile' | 'Desktop' | 'Tablet';
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  details: string;
}

export interface Order {
  id: string;
  orderRef: string;
  idempotencyKey: string;
  customerId: string;
  customerName: string;
  normalizedPhone: string;
  localPhone: string;
  deliveryZoneId: string;
  deliveryZoneName: string;
  deliveryAddress: string;
  deliveryInstructions: string;
  items: OrderLineItem[];
  subtotal: number;
  deliveryFee: number | null;
  total: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  amountPaid: number;
  attribution: AttributionData;
  notes: string;
  followUpDate: string;
  auditTrail: AuditEntry[];
  whatsappClickCount: number;
  createdAt: string;
  updatedAt: string;
}

export type CustomerSegment = 'Prospect' | 'New' | 'Returning';

export interface CustomerInteraction {
  id: string;
  timestamp: string;
  channel: 'WhatsApp' | 'Phone Call' | 'Website' | 'Note';
  summary: string;
}

export interface Customer {
  id: string;
  normalizedPhone: string;
  localPhone: string;
  name: string;
  segment: CustomerSegment;
  primarySource: string;
  orderCount: number;
  totalSpent: number;
  notes: string;
  followUpDate: string;
  interactions: CustomerInteraction[];
  createdAt: string;
  lastActivityAt: string;
}

export type EnquiryStatus = 'New' | 'Contacted' | 'Follow-up' | 'Converted' | 'Closed';

export interface Enquiry {
  id: string;
  name: string;
  normalizedPhone: string;
  localPhone: string;
  subject: string;
  message: string;
  source: 'Website Form' | 'WhatsApp Manual' | 'Instagram DM' | 'Facebook Ad';
  status: EnquiryStatus;
  convertedOrderRef?: string;
  followUpDate: string;
  createdAt: string;
}

export type ConversionEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Lead'
  | 'WhatsAppClick'
  | 'Purchase';

export interface ConversionEvent {
  id: string;
  eventName: ConversionEventName;
  eventId: string;
  orderRef?: string;
  productId?: string;
  value?: number;
  source: string;
  deviceType: 'Mobile' | 'Desktop' | 'Tablet';
  timestamp: string;
}

export interface SiteSettings {
  businessName: string;
  whatsappNumber: string;
  phoneDisplay: string;
  email: string;
  location: string;
  instagramHandle: string;
  facebookHandle: string;
  announcementBar: string;
  announcementEnabled: boolean;
  heroHeadline: string;
  heroSubheading: string;
  minimumOrderGhs: number;
  freeDeliveryThresholdGhs: number | null;
}

export interface StoreState {
  products: Product[];
  categories: Category[];
  deliveryZones: DeliveryZone[];
  orders: Order[];
  customers: Customer[];
  enquiries: Enquiry[];
  conversionEvents: ConversionEvent[];
  orderCounter: number;
  settings: SiteSettings;
}
