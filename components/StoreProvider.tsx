'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_STORE_STATE } from '@/lib/seed-data';
import { applyOfficialOrderContact } from '@/lib/order-contact';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  calculateBagTotals,
  formatOrderRef,
  upsertCustomerRecord,
  validateGhanaPhone,
} from '@/lib/store-logic';
import type {
  AttributionData,
  BagItem,
  Category,
  ConversionEvent,
  ConversionEventName,
  Customer,
  DeliveryZone,
  Enquiry,
  EnquiryStatus,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductStatus,
  SiteSettings,
  StoreState,
} from '@/lib/types';

const STORAGE_KEY_STATE = 'kaffy_store_state_v1';
const STORAGE_KEY_BAG = 'kaffy_bag_v1';
const STORAGE_KEY_ATTR = 'kaffy_attribution_v1';
const STORAGE_KEY_ADMIN = 'kaffy_admin_auth_v1';

interface SubmitOrderInput {
  idempotencyKey: string;
  customerName: string;
  phone: string;
  deliveryZoneId: string; // 'unlisted' or zone.id
  deliveryAddress: string;
  deliveryInstructions?: string;
}

interface SubmitOrderResult {
  ok: boolean;
  error?: string;
  order?: Order;
  whatsappUrl?: string;
  whatsappMessage?: string;
}

interface StoreContextValue {
  state: StoreState;
  bag: BagItem[];
  bagCount: number;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  hydrated: boolean;
  adminAuthenticated: boolean;
  attribution: AttributionData;
  addToBag: (productId: string, quantity?: number, openDrawer?: boolean) => void;
  updateBagQuantity: (productId: string, quantity: number) => void;
  removeFromBag: (productId: string) => void;
  clearBag: () => void;
  submitOrder: (input: SubmitOrderInput) => SubmitOrderResult;
  trackWhatsAppClick: (orderRef: string) => void;
  submitEnquiry: (input: {
    name: string;
    phone: string;
    subject: string;
    message: string;
    source?: Enquiry['source'];
  }) => { ok: boolean; error?: string };
  trackConversion: (
    eventName: ConversionEventName,
    meta?: { productId?: string; orderRef?: string; value?: number }
  ) => void;
  loginAdmin: (passcode: string) => boolean;
  logoutAdmin: () => void;
  saveProduct: (product: Product) => void;
  duplicateProduct: (productId: string) => void;
  toggleProductStock: (productId: string) => void;
  setProductStatus: (productId: string, status: ProductStatus) => void;
  saveCategory: (category: Category) => void;
  saveDeliveryZone: (zone: DeliveryZone) => void;
  updateSettings: (settings: SiteSettings) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateOrderPayment: (orderId: string, paymentStatus: PaymentStatus, amountPaid: number) => void;
  adjustOrderDeliveryFee: (orderId: string, newFee: number | null, reason: string) => void;
  updateOrderNotes: (orderId: string, notes: string, followUpDate: string) => void;
  addCustomerInteraction: (
    customerId: string,
    channel: 'WhatsApp' | 'Phone Call' | 'Website' | 'Note',
    summary: string
  ) => void;
  updateCustomerDetails: (customerId: string, notes: string, followUpDate: string) => void;
  updateEnquiryStatus: (enquiryId: string, status: EnquiryStatus, followUpDate?: string) => void;
  resetDemoData: () => void;
}

const DEFAULT_ATTRIBUTION: AttributionData = {
  utmSource: 'direct',
  utmMedium: 'organic',
  utmCampaign: '',
  utmContent: '',
  utmTerm: '',
  fbclid: '',
  landingPage: '/',
  referrer: '',
  deviceType: 'Desktop',
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StoreState>(INITIAL_STORE_STATE);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [attribution, setAttribution] = useState<AttributionData>(DEFAULT_ATTRIBUTION);

  // Hydrate persisted local state on mount without synchronous setState in effect body
  useEffect(() => {
    const hydrateTimer = window.setTimeout(() => {
      try {
        const savedState = localStorage.getItem(STORAGE_KEY_STATE);
        if (savedState) {
          const parsed = JSON.parse(savedState) as StoreState;
          if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.orders)) {
            // Preserve all existing local data, but never restore an obsolete ordering number.
            setState({ ...parsed, settings: applyOfficialOrderContact({ ...INITIAL_STORE_STATE.settings, ...parsed.settings }) });
          }
        }
        const savedBag = localStorage.getItem(STORAGE_KEY_BAG);
        if (savedBag) {
          const parsedBag = JSON.parse(savedBag) as BagItem[];
          if (Array.isArray(parsedBag)) {
            setBag(parsedBag);
          }
        }
        const savedAdmin = localStorage.getItem(STORAGE_KEY_ADMIN);
        if (savedAdmin === 'true') {
          setAdminAuthenticated(true);
        }

        const urlParams = new URLSearchParams(window.location.search);
        const width = window.innerWidth;
        const deviceType: AttributionData['deviceType'] =
          width < 768 ? 'Mobile' : width < 1024 ? 'Tablet' : 'Desktop';

        const savedAttr = localStorage.getItem(STORAGE_KEY_ATTR);
        let nextAttr: AttributionData = savedAttr
          ? (JSON.parse(savedAttr) as AttributionData)
          : {
              ...DEFAULT_ATTRIBUTION,
              landingPage: window.location.pathname,
              referrer: document.referrer || '',
              deviceType,
            };

        const utmSource = urlParams.get('utm_source');
        const fbclid = urlParams.get('fbclid');
        if (utmSource || fbclid) {
          nextAttr = {
            utmSource: utmSource || (fbclid ? 'facebook' : nextAttr.utmSource),
            utmMedium: urlParams.get('utm_medium') || (fbclid ? 'paid_social' : nextAttr.utmMedium),
            utmCampaign: urlParams.get('utm_campaign') || nextAttr.utmCampaign,
            utmContent: urlParams.get('utm_content') || nextAttr.utmContent,
            utmTerm: urlParams.get('utm_term') || nextAttr.utmTerm,
            fbclid: fbclid || nextAttr.fbclid,
            landingPage: window.location.pathname,
            referrer: document.referrer || nextAttr.referrer,
            deviceType,
          };
        } else {
          nextAttr = { ...nextAttr, deviceType };
        }

        setAttribution(nextAttr);
        localStorage.setItem(STORAGE_KEY_ATTR, JSON.stringify(nextAttr));
      } catch {
        // Ignore storage parsing errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(hydrateTimer);
  }, []);

  // Persist state changes
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
    } catch {
      // Ignore quota issues
    }
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_BAG, JSON.stringify(bag));
    } catch {
      // Ignore quota issues
    }
  }, [bag, hydrated]);

  const bagCount = useMemo(() => {
    const validIds = new Set(
      state.products.filter((p) => p.status === 'published' && p.inStock).map((p) => p.id)
    );
    return bag.reduce((sum, item) => (validIds.has(item.productId) ? sum + item.quantity : sum), 0);
  }, [bag, state.products]);

  const trackConversion = useCallback(
    (
      eventName: ConversionEventName,
      meta?: { productId?: string; orderRef?: string; value?: number }
    ) => {
      setState((prev) => {
        // Strict rule: Purchase must never be duplicated for the same orderRef
        if (
          eventName === 'Purchase' &&
          meta?.orderRef &&
          prev.conversionEvents.some(
            (e) => e.eventName === 'Purchase' && e.orderRef === meta.orderRef
          )
        ) {
          return prev;
        }
        const evt: ConversionEvent = {
          id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          eventName,
          eventId: `${eventName.toLowerCase()}-${meta?.orderRef || Date.now()}`,
          productId: meta?.productId,
          orderRef: meta?.orderRef,
          value: meta?.value,
          source: attribution.utmSource || 'direct',
          deviceType: attribution.deviceType,
          timestamp: new Date().toISOString(),
        };
        return {
          ...prev,
          conversionEvents: [evt, ...prev.conversionEvents].slice(0, 250),
        };
      });
    },
    [attribution.deviceType, attribution.utmSource]
  );

  const addToBag = useCallback(
    (productId: string, quantity = 1, openDrawer = true) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product || product.status !== 'published' || !product.inStock || quantity <= 0) {
        return;
      }

      setBag((prev) => {
        const existing = prev.find((i) => i.productId === productId);
        if (existing) {
          return prev.map((i) =>
            i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { productId, quantity }];
      });

      const effectivePrice =
        product.discountPrice && product.discountPrice < product.price
          ? product.discountPrice
          : product.price;
      trackConversion('AddToCart', {
        productId,
        value: effectivePrice * quantity,
      });

      if (openDrawer) {
        setIsBagOpen(true);
      }
    },
    [state.products, trackConversion]
  );

  const updateBagQuantity = useCallback((productId: string, quantity: number) => {
    setBag((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) => (i.productId === productId ? { ...i, quantity } : i));
    });
  }, []);

  const removeFromBag = useCallback((productId: string) => {
    setBag((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearBag = useCallback(() => {
    setBag([]);
  }, []);

  const submitOrder = useCallback(
    (input: SubmitOrderInput): SubmitOrderResult => {
      // Idempotency check: prevent duplicate orders for the same submission key
      const existingOrder = state.orders.find((o) => o.idempotencyKey === input.idempotencyKey);
      if (existingOrder) {
        const msg = buildWhatsAppOrderMessage(existingOrder);
        return {
          ok: true,
          order: existingOrder,
          whatsappMessage: msg,
          whatsappUrl: buildWhatsAppUrl(state.settings.whatsappNumber, msg),
        };
      }

      const name = input.customerName.trim();
      if (name.length < 2) {
        return { ok: false, error: 'Enter your full name.' };
      }

      const phoneCheck = validateGhanaPhone(input.phone);
      if (!phoneCheck.valid) {
        return { ok: false, error: phoneCheck.error };
      }

      const address = input.deliveryAddress.trim();
      if (address.length < 5) {
        return { ok: false, error: 'Enter a detailed delivery address or landmark.' };
      }

      const zone =
        input.deliveryZoneId === 'unlisted'
          ? null
          : state.deliveryZones.find((z) => z.id === input.deliveryZoneId && z.enabled) || null;

      if (input.deliveryZoneId !== 'unlisted' && !zone) {
        return { ok: false, error: 'Select a valid delivery area.' };
      }

      // Recalculate strictly against current published/in-stock catalogue prices
      const totals = calculateBagTotals(
        bag,
        state.products,
        zone,
        state.settings.freeDeliveryThresholdGhs
      );

      if (totals.items.length === 0) {
        return {
          ok: false,
          error: 'Your bag has no available items. Please review your shopping bag.',
        };
      }

      if (totals.subtotal < state.settings.minimumOrderGhs) {
        return {
          ok: false,
          error: `Minimum order subtotal is GHS ${state.settings.minimumOrderGhs}.`,
        };
      }

      const now = new Date().toISOString();
      const nextCounter = state.orderCounter;
      const orderRef = formatOrderRef(nextCounter);
      const deliveryZoneName = zone ? zone.name : 'Unlisted Area (Fee TBC on WhatsApp)';

      const { updatedCustomers, customerId } = upsertCustomerRecord(state.customers, {
        normalizedPhone: phoneCheck.normalizedPhone,
        localPhone: phoneCheck.localPhone,
        name,
        source: attribution.utmSource || 'Website',
        orderAmount: 0, // Spent increments when paid or confirmed, let's track paid revenue cleanly
        interactionSummary: `Submitted order ${orderRef} (${totals.items.length} items)`,
        channel: 'Website',
        isOrder: true,
        timestamp: now,
      });

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderRef,
        idempotencyKey: input.idempotencyKey,
        customerId,
        customerName: name,
        normalizedPhone: phoneCheck.normalizedPhone,
        localPhone: phoneCheck.localPhone,
        deliveryZoneId: zone ? zone.id : 'unlisted',
        deliveryZoneName,
        deliveryAddress: address,
        deliveryInstructions: (input.deliveryInstructions || '').trim(),
        items: totals.items,
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        total: totals.total,
        orderStatus: 'Pending',
        paymentStatus: 'Unpaid',
        amountPaid: 0,
        attribution,
        notes: '',
        followUpDate: '',
        auditTrail: [
          {
            id: `aud-${Date.now()}`,
            timestamp: now,
            actor: 'Customer Checkout',
            action: 'Order created',
            details:
              totals.deliveryFee === null
                ? 'Unlisted area — delivery fee to be confirmed on WhatsApp.'
                : `Delivery fee set to GHS ${totals.deliveryFee} (${deliveryZoneName}).`,
          },
        ],
        whatsappClickCount: 1,
        createdAt: now,
        updatedAt: now,
      };

      const leadEvt: ConversionEvent = {
        id: `evt-lead-${Date.now()}`,
        eventName: 'Lead',
        eventId: `lead-${orderRef}`,
        orderRef,
        value: totals.total,
        source: attribution.utmSource || 'direct',
        deviceType: attribution.deviceType,
        timestamp: now,
      };

      const waEvt: ConversionEvent = {
        id: `evt-wa-${Date.now() + 1}`,
        eventName: 'WhatsAppClick',
        eventId: `wac-${orderRef}`,
        orderRef,
        value: totals.total,
        source: attribution.utmSource || 'direct',
        deviceType: attribution.deviceType,
        timestamp: now,
      };

      setState((prev) => ({
        ...prev,
        orderCounter: prev.orderCounter + 1,
        orders: [newOrder, ...prev.orders],
        customers: updatedCustomers,
        conversionEvents: [waEvt, leadEvt, ...prev.conversionEvents].slice(0, 250),
      }));

      setBag([]);
      const whatsappMessage = buildWhatsAppOrderMessage(newOrder);
      const whatsappUrl = buildWhatsAppUrl(state.settings.whatsappNumber, whatsappMessage);

      return {
        ok: true,
        order: newOrder,
        whatsappMessage,
        whatsappUrl,
      };
    },
    [attribution, bag, state.customers, state.deliveryZones, state.orderCounter, state.orders, state.products, state.settings]
  );

  const trackWhatsAppClick = useCallback(
    (orderRef: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.orderRef === orderRef ? { ...o, whatsappClickCount: o.whatsappClickCount + 1 } : o
        ),
        conversionEvents: [
          {
            id: `evt-wac-${Date.now()}`,
            eventName: 'WhatsAppClick' as const,
            eventId: `wac-${orderRef}-${Date.now()}`,
            orderRef,
            source: attribution.utmSource || 'direct',
            deviceType: attribution.deviceType,
            timestamp: now,
          },
          ...prev.conversionEvents,
        ].slice(0, 250),
      }));
    },
    [attribution.deviceType, attribution.utmSource]
  );

  const submitEnquiry = useCallback(
    (input: {
      name: string;
      phone: string;
      subject: string;
      message: string;
      source?: Enquiry['source'];
    }) => {
      const name = input.name.trim();
      if (name.length < 2) {
        return { ok: false, error: 'Enter your name.' };
      }
      const phoneCheck = validateGhanaPhone(input.phone);
      if (!phoneCheck.valid) {
        return { ok: false, error: phoneCheck.error };
      }
      if (!input.message.trim()) {
        return { ok: false, error: 'Enter a short message about your enquiry.' };
      }

      const now = new Date().toISOString();
      const source = input.source || 'Website Form';

      const newEnquiry: Enquiry = {
        id: `enq-${Date.now()}`,
        name,
        normalizedPhone: phoneCheck.normalizedPhone,
        localPhone: phoneCheck.localPhone,
        subject: input.subject.trim() || 'Product Enquiry',
        message: input.message.trim(),
        source,
        status: 'New',
        followUpDate: '',
        createdAt: now,
      };

      const { updatedCustomers } = upsertCustomerRecord(state.customers, {
        normalizedPhone: phoneCheck.normalizedPhone,
        localPhone: phoneCheck.localPhone,
        name,
        source,
        interactionSummary: `Enquiry (${source}): ${newEnquiry.subject}`,
        channel: source === 'WhatsApp Manual' ? 'WhatsApp' : 'Website',
        isOrder: false,
        timestamp: now,
      });

      const leadEvt: ConversionEvent = {
        id: `evt-enq-${Date.now()}`,
        eventName: 'Lead',
        eventId: `lead-enq-${Date.now()}`,
        source: attribution.utmSource || source,
        deviceType: attribution.deviceType,
        timestamp: now,
      };

      setState((prev) => ({
        ...prev,
        enquiries: [newEnquiry, ...prev.enquiries],
        customers: updatedCustomers,
        conversionEvents: [leadEvt, ...prev.conversionEvents].slice(0, 250),
      }));

      return { ok: true };
    },
    [attribution.deviceType, attribution.utmSource, state.customers]
  );

  const loginAdmin = useCallback((passcode: string) => {
    if (passcode.trim().toLowerCase() === 'kaffy2026' || passcode.trim() === 'demo') {
      setAdminAuthenticated(true);
      try {
        localStorage.setItem(STORAGE_KEY_ADMIN, 'true');
      } catch {
        // ignore
      }
      return true;
    }
    return false;
  }, []);

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    try {
      localStorage.removeItem(STORAGE_KEY_ADMIN);
    } catch {
      // ignore
    }
  }, []);

  const saveProduct = useCallback((product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      return {
        ...prev,
        products: exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [...prev.products, product],
      };
    });
  }, []);

  const duplicateProduct = useCallback((productId: string) => {
    setState((prev) => {
      const source = prev.products.find((p) => p.id === productId);
      if (!source) return prev;
      const copyId = `prod-${Date.now()}`;
      const copy: Product = {
        ...source,
        id: copyId,
        slug: `${source.slug}-copy-${Date.now().toString().slice(-4)}`,
        name: `${source.name} (Copy)`,
        status: 'draft',
        featured: false,
        displayOrder: prev.products.length + 1,
      };
      return {
        ...prev,
        products: [...prev.products, copy],
      };
    });
  }, []);

  const toggleProductStock = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, inStock: !p.inStock } : p
      ),
    }));
  }, []);

  const setProductStatus = useCallback((productId: string, status: ProductStatus) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, status } : p)),
    }));
  }, []);

  const saveCategory = useCallback((category: Category) => {
    setState((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      return {
        ...prev,
        categories: exists
          ? prev.categories.map((c) => (c.id === category.id ? category : c))
          : [...prev.categories, category],
      };
    });
  }, []);

  const saveDeliveryZone = useCallback((zone: DeliveryZone) => {
    setState((prev) => {
      const exists = prev.deliveryZones.some((z) => z.id === zone.id);
      return {
        ...prev,
        deliveryZones: exists
          ? prev.deliveryZones.map((z) => (z.id === zone.id ? zone : z))
          : [...prev.deliveryZones, zone],
      };
    });
  }, []);

  const updateSettings = useCallback((settings: SiteSettings) => {
    setState((prev) => ({ ...prev, settings: applyOfficialOrderContact(settings) }));
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: status,
              updatedAt: now,
              auditTrail: [
                ...o.auditTrail,
                {
                  id: `aud-${Date.now()}`,
                  timestamp: now,
                  actor: 'Admin',
                  action: 'Order status updated',
                  details: `Changed to ${status}.`,
                },
              ],
            }
          : o
      ),
    }));
  }, []);

  const updateOrderPayment = useCallback(
    (orderId: string, paymentStatus: PaymentStatus, amountPaid: number) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const order = prev.orders.find((o) => o.id === orderId);
        if (!order) return prev;

        const alreadyHadPurchase = prev.conversionEvents.some(
          (e) => e.eventName === 'Purchase' && e.orderRef === order.orderRef
        );

        const shouldFirePurchase = paymentStatus === 'Paid' && !alreadyHadPurchase;
        const deltaSpent = amountPaid - order.amountPaid;

        const nextEvents = shouldFirePurchase
          ? [
              {
                id: `evt-pur-${Date.now()}`,
                eventName: 'Purchase' as const,
                eventId: `pur-${order.orderRef}`,
                orderRef: order.orderRef,
                value: order.total,
                source: order.attribution.utmSource || 'direct',
                deviceType: order.attribution.deviceType,
                timestamp: now,
              },
              ...prev.conversionEvents,
            ].slice(0, 250)
          : prev.conversionEvents;

        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  paymentStatus,
                  amountPaid,
                  updatedAt: now,
                  auditTrail: [
                    ...o.auditTrail,
                    {
                      id: `aud-${Date.now()}`,
                      timestamp: now,
                      actor: 'Admin',
                      action: 'Payment updated',
                      details: `Marked ${paymentStatus} (GHS ${amountPaid}).${shouldFirePurchase ? ' Purchase conversion recorded.' : ''}`,
                    },
                  ],
                }
              : o
          ),
          customers: prev.customers.map((c) =>
            c.id === order.customerId
              ? {
                  ...c,
                  totalSpent: Math.max(0, c.totalSpent + deltaSpent),
                  lastActivityAt: now,
                }
              : c
          ),
          conversionEvents: nextEvents,
        };
      });
    },
    []
  );

  const adjustOrderDeliveryFee = useCallback(
    (orderId: string, newFee: number | null, reason: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => {
          if (o.id !== orderId) return o;
          const nextTotal = o.subtotal + (newFee ?? 0);
          return {
            ...o,
            deliveryFee: newFee,
            total: nextTotal,
            updatedAt: now,
            auditTrail: [
              ...o.auditTrail,
              {
                id: `aud-${Date.now()}`,
                timestamp: now,
                actor: 'Admin',
                action: 'Delivery fee adjusted',
                details: `Fee changed from ${o.deliveryFee === null ? 'TBC' : `GHS ${o.deliveryFee}`} to ${newFee === null ? 'TBC' : `GHS ${newFee}`}. Reason: ${reason || 'Confirmed dispatch rate'}`,
              },
            ],
          };
        }),
      }));
    },
    []
  );

  const updateOrderNotes = useCallback(
    (orderId: string, notes: string, followUpDate: string) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId ? { ...o, notes, followUpDate, updatedAt: now } : o
        ),
      }));
    },
    []
  );

  const addCustomerInteraction = useCallback(
    (
      customerId: string,
      channel: 'WhatsApp' | 'Phone Call' | 'Website' | 'Note',
      summary: string
    ) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId
            ? {
                ...c,
                lastActivityAt: now,
                interactions: [
                  {
                    id: `int-${Date.now()}`,
                    timestamp: now,
                    channel,
                    summary,
                  },
                  ...c.interactions,
                ],
              }
            : c
        ),
      }));
    },
    []
  );

  const updateCustomerDetails = useCallback(
    (customerId: string, notes: string, followUpDate: string) => {
      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === customerId ? { ...c, notes, followUpDate } : c
        ),
      }));
    },
    []
  );

  const updateEnquiryStatus = useCallback(
    (enquiryId: string, status: EnquiryStatus, followUpDate?: string) => {
      setState((prev) => ({
        ...prev,
        enquiries: prev.enquiries.map((e) =>
          e.id === enquiryId
            ? {
                ...e,
                status,
                followUpDate: followUpDate !== undefined ? followUpDate : e.followUpDate,
              }
            : e
        ),
      }));
    },
    []
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_STORE_STATE);
    setBag([]);
    try {
      localStorage.removeItem(STORAGE_KEY_STATE);
      localStorage.removeItem(STORAGE_KEY_BAG);
    } catch {
      // ignore
    }
  }, []);

  const value: StoreContextValue = {
    state,
    bag,
    bagCount,
    isBagOpen,
    setIsBagOpen,
    hydrated,
    adminAuthenticated,
    attribution,
    addToBag,
    updateBagQuantity,
    removeFromBag,
    clearBag,
    submitOrder,
    trackWhatsAppClick,
    submitEnquiry,
    trackConversion,
    loginAdmin,
    logoutAdmin,
    saveProduct,
    duplicateProduct,
    toggleProductStock,
    setProductStatus,
    saveCategory,
    saveDeliveryZone,
    updateSettings,
    updateOrderStatus,
    updateOrderPayment,
    adjustOrderDeliveryFee,
    updateOrderNotes,
    addCustomerInteraction,
    updateCustomerDetails,
    updateEnquiryStatus,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
