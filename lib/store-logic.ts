import type {
  BagItem,
  Customer,
  DeliveryZone,
  Order,
  OrderLineItem,
  Product,
} from './types';

export interface PhoneValidationResult {
  valid: boolean;
  normalizedPhone: string; // +233XXXXXXXXX
  localPhone: string; // 0XXXXXXXXX
  whatsappDigits: string; // 233XXXXXXXXX
  error?: string;
}

const VALID_GHANA_NETWORK_PREFIXES = new Set([
  '20', '23', '24', '25', '26', '27', '28', '29',
  '50', '53', '54', '55', '56', '57', '59',
]);

/**
 * Validates and normalizes Ghanaian phone numbers (local 0XXXXXXXXX or international +233 / 233 / 00233).
 */
export function validateGhanaPhone(rawInput: string): PhoneValidationResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalizedPhone: '',
      localPhone: '',
      whatsappDigits: '',
      error: 'Enter your mobile or WhatsApp number.',
    };
  }

  let digits = trimmed.replace(/[\s\-().+]/g, '');
  if (!/^\d+$/.test(digits)) {
    return {
      valid: false,
      normalizedPhone: '',
      localPhone: '',
      whatsappDigits: '',
      error: 'Phone number should contain digits only.',
    };
  }

  if (digits.startsWith('00233')) {
    digits = digits.slice(2);
  }

  let subscriber9 = '';
  if (digits.startsWith('233') && digits.length === 12) {
    subscriber9 = digits.slice(3);
  } else if (digits.startsWith('0') && digits.length === 10) {
    subscriber9 = digits.slice(1);
  } else {
    return {
      valid: false,
      normalizedPhone: '',
      localPhone: '',
      whatsappDigits: '',
      error: 'Use a valid 10-digit Ghana number (e.g. 024 123 4567) or +233 format.',
    };
  }

  const prefix = subscriber9.slice(0, 2);
  if (!VALID_GHANA_NETWORK_PREFIXES.has(prefix)) {
    return {
      valid: false,
      normalizedPhone: '',
      localPhone: '',
      whatsappDigits: '',
      error: 'Enter a valid Ghanaian mobile network prefix (MTN, Telecel, or AT).',
    };
  }

  return {
    valid: true,
    normalizedPhone: `+233${subscriber9}`,
    localPhone: `0${subscriber9}`,
    whatsappDigits: `233${subscriber9}`,
  };
}

export function getEffectivePrice(product: Pick<Product, 'price' | 'discountPrice'>): number {
  if (
    typeof product.discountPrice === 'number' &&
    product.discountPrice > 0 &&
    product.discountPrice < product.price
  ) {
    return product.discountPrice;
  }
  return product.price;
}

export function formatGhs(amount: number): string {
  return `GHS ${amount.toLocaleString('en-GH', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatOrderRef(counter: number): string {
  return `KF-${String(counter).padStart(5, '0')}`;
}

export interface BagTotals {
  items: OrderLineItem[];
  unavailableItems: Product[];
  subtotal: number;
  deliveryFee: number | null;
  freeDeliveryApplied: boolean;
  total: number;
  itemCount: number;
}

export function calculateBagTotals(
  bag: BagItem[],
  products: Product[],
  selectedZone: DeliveryZone | null,
  freeDeliveryThresholdGhs: number | null = null
): BagTotals {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const items: OrderLineItem[] = [];
  const unavailableItems: Product[] = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const entry of bag) {
    if (entry.quantity <= 0) continue;
    const product = productMap.get(entry.productId);
    if (!product || product.status !== 'published') continue;
    if (!product.inStock) {
      unavailableItems.push(product);
      continue;
    }

    const unitPrice = getEffectivePrice(product);
    const lineTotal = unitPrice * entry.quantity;
    subtotal += lineTotal;
    itemCount += entry.quantity;

    items.push({
      productId: product.id,
      productName: product.name,
      weightLabel: product.weightLabel,
      unitPrice,
      quantity: entry.quantity,
      lineTotal,
    });
  }

  let deliveryFee: number | null = selectedZone ? selectedZone.fee : null;
  let freeDeliveryApplied = false;

  if (
    deliveryFee !== null &&
    freeDeliveryThresholdGhs !== null &&
    freeDeliveryThresholdGhs > 0 &&
    subtotal >= freeDeliveryThresholdGhs
  ) {
    deliveryFee = 0;
    freeDeliveryApplied = true;
  }

  const total = subtotal + (deliveryFee ?? 0);

  return {
    items,
    unavailableItems,
    subtotal,
    deliveryFee,
    freeDeliveryApplied,
    total,
    itemCount,
  };
}

export function buildWhatsAppOrderMessage(order: {
  orderRef: string;
  items: OrderLineItem[];
  deliveryFee: number | null;
  total: number;
  customerName: string;
  localPhone: string;
  deliveryZoneName: string;
  deliveryAddress: string;
  deliveryInstructions?: string;
}): string {
  const itemLines = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.productName} × ${item.quantity} — ${formatGhs(item.lineTotal)}`
    )
    .join('\n');

  const feeLine =
    order.deliveryFee === null
      ? 'Delivery fee: To be confirmed on WhatsApp'
      : order.deliveryFee === 0
        ? 'Delivery fee: GHS 0 (Free delivery threshold met)'
        : `Delivery fee: ${formatGhs(order.deliveryFee)}`;

  const totalLabel =
    order.deliveryFee === null
      ? `Order subtotal (excl. delivery): ${formatGhs(order.total)}`
      : `Order total: ${formatGhs(order.total)}`;

  const locationText = order.deliveryZoneName
    ? `${order.deliveryZoneName} — ${order.deliveryAddress}`
    : order.deliveryAddress;

  const lines = [
    'Hello Kaffy Foodz & Spices, I would like to place an order.',
    '',
    `Order reference: ${order.orderRef}`,
    itemLines,
    feeLine,
    totalLabel,
    '',
    `Name: ${order.customerName}`,
    `Phone: ${order.localPhone}`,
    `Delivery location: ${locationText}`,
  ];

  if (order.deliveryInstructions && order.deliveryInstructions.trim()) {
    lines.push(`Delivery notes: ${order.deliveryInstructions.trim()}`);
  }

  lines.push('', 'Kindly confirm my order.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(businessWhatsappDigits: string, message: string): string {
  const cleaned = businessWhatsappDigits.replace(/\D/g, '');
  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
}

export function upsertCustomerRecord(
  customers: Customer[],
  payload: {
    normalizedPhone: string;
    localPhone: string;
    name: string;
    source: string;
    orderAmount?: number;
    interactionSummary: string;
    channel: 'WhatsApp' | 'Phone Call' | 'Website' | 'Note';
    isOrder: boolean;
    timestamp: string;
  }
): { updatedCustomers: Customer[]; customerId: string } {
  const existing = customers.find((c) => c.normalizedPhone === payload.normalizedPhone);

  if (existing) {
    const newOrderCount = payload.isOrder ? existing.orderCount + 1 : existing.orderCount;
    const segment =
      newOrderCount >= 2 ? 'Returning' : newOrderCount === 1 ? 'New' : 'Prospect';

    const updated: Customer = {
      ...existing,
      name: payload.name || existing.name,
      orderCount: newOrderCount,
      totalSpent: existing.totalSpent + (payload.orderAmount ?? 0),
      segment,
      lastActivityAt: payload.timestamp,
      interactions: [
        {
          id: `int-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: payload.timestamp,
          channel: payload.channel,
          summary: payload.interactionSummary,
        },
        ...existing.interactions,
      ],
    };

    return {
      updatedCustomers: customers.map((c) => (c.id === existing.id ? updated : c)),
      customerId: existing.id,
    };
  }

  const newId = `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const orderCount = payload.isOrder ? 1 : 0;
  const newCustomer: Customer = {
    id: newId,
    normalizedPhone: payload.normalizedPhone,
    localPhone: payload.localPhone,
    name: payload.name,
    segment: orderCount >= 1 ? 'New' : 'Prospect',
    primarySource: payload.source || 'Direct',
    orderCount,
    totalSpent: payload.orderAmount ?? 0,
    notes: '',
    followUpDate: '',
    interactions: [
      {
        id: `int-${Date.now()}`,
        timestamp: payload.timestamp,
        channel: payload.channel,
        summary: payload.interactionSummary,
      },
    ],
    createdAt: payload.timestamp,
    lastActivityAt: payload.timestamp,
  };

  return {
    updatedCustomers: [newCustomer, ...customers],
    customerId: newId,
  };
}

export function ordersToCsv(orders: Order[]): string {
  const headers = [
    'Order Ref',
    'Date',
    'Customer Name',
    'Phone',
    'Delivery Area',
    'Address',
    'Items',
    'Subtotal (GHS)',
    'Delivery Fee (GHS)',
    'Total (GHS)',
    'Order Status',
    'Payment Status',
    'Amount Paid (GHS)',
    'Source',
    'Campaign',
  ];

  const escape = (val: string | number | null | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((order) => [
    order.orderRef,
    order.createdAt.slice(0, 10),
    order.customerName,
    order.localPhone,
    order.deliveryZoneName,
    order.deliveryAddress,
    order.items.map((i) => `${i.productName} x${i.quantity}`).join('; '),
    order.subtotal,
    order.deliveryFee === null ? 'TBC on WhatsApp' : order.deliveryFee,
    order.total,
    order.orderStatus,
    order.paymentStatus,
    order.amountPaid,
    order.attribution.utmSource || 'Direct',
    order.attribution.utmCampaign || '-',
  ]);

  return [headers, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}
