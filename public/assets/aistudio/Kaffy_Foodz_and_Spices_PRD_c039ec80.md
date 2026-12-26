# Product Requirements Document (PRD)

Version 1.0 \| Ghana \| WhatsApp-first online store

## 1. Project overview

Build a simple, fast and mobile-friendly website that showcases Shito, spices and other food products. Customers coming from Facebook and Instagram advertisements should be able to select products, submit an order and continue on WhatsApp to confirm payment and delivery.

## 2. Main objectives

- Generate sales from Meta advertisements.

- Make products, prices and availability easy to find.

- Allow customers to order multiple products without registering.

- Give the business owner a secure dashboard to manage products, orders, customers and enquiries.

- Measure which advertisements generate leads and actual paid sales.

## 3. Customer journey

Meta ad → Website → Select products → Shopping bag → Delivery details → Save order → WhatsApp → Confirm payment and delivery.

## 4. Website pages

Home, Shop, Category pages, Product details, Shopping bag, Checkout, Order confirmation, About, Contact, Privacy policy, Delivery and returns policy, and a private Admin portal.

## 5. Design direction

Use a clean, warm, food-inspired design with clear prices, quality product photographs, simple navigation and prominent shopping buttons. Both the storefront and admin portal must work on phones, tablets and computers without horizontal scrolling or overlapping elements.

# 6. Storefront and products

## Homepage

- Logo, simple navigation, shopping bag icon and item count.

- Hero image with a clear Shop Now button.

- Feature the three Shito sizes as separate products.

- Show categories: Shito, Spices and Food Products.

- Display brand information, genuine testimonials when available, contact details and policy links.

## Product catalogue

Each Shito size is a separate product with its own price, image, availability and shareable URL. Other spices and food products can be added through the admin portal.

- Product name, category, price, images, description and size or weight.

- Ingredients, allergens, storage instructions and shelf life where applicable.

- Optional discount price, featured status and display order.

- Available / Out of stock toggle and Draft / Published status.

- Product-specific SEO title, description and URL.

## Shopping bag

- Add multiple products, change quantities, remove items and see the subtotal.

- Keep bag contents when customers refresh or navigate between pages.

- Disable ordering of out-of-stock products.

- Recheck current prices and availability on the server before saving an order.

## Product details

Show images, product information, price, quantity selector, Add to Bag button and related products. Every product must have a direct link suitable for advertisements and WhatsApp sharing.

# 7. Checkout and WhatsApp

## Customer information

Collect full name, mobile or WhatsApp number, delivery area and detailed address. Additional delivery instructions are optional. No email, password or customer account is required. Validate Ghanaian phone numbers.

## Delivery fees

The customer selects a delivery area and the system calculates the fee using rates set by the administrator. Show subtotal, delivery fee and total before submission. For unlisted areas, clearly indicate that delivery fees will be confirmed on WhatsApp; do not assume free delivery.

## Order submission

The button reads “Confirm Order on WhatsApp”. Validate the order, generate a unique reference (e.g. KF-00246), save the order and customer details, record the lead, then open WhatsApp with a prepared message. Provide a confirmation page and a retry link if WhatsApp does not open. Retrying must not create a second order.

## Example WhatsApp message

Hello Kaffy Foodz & Spices, I would like to place an order.  
  
Order reference: KF-00246  
1. Kaffy Shito – Small × 1 — GHS 35  
2. Kaffy Shito – Medium × 1 — GHS 60  
Delivery fee: GHS 20  
Order total: GHS 115  
  
Name: \[Customer name\]  
Phone: \[Phone number\]  
Delivery location: \[Address\]  
  
Kindly confirm my order.

Example prices only. The customer must press Send in WhatsApp. Opening WhatsApp does not prove that a message was sent or a sale completed.

# 8. Admin portal and sales management

## Dashboard

Show orders, pending and completed sales, actual revenue, customers, website visitors, WhatsApp clicks, conversion rates, best-selling products and out-of-stock products. Include date filters.

## Products, categories and delivery

- Create, edit, duplicate, publish, unpublish and archive products; upload images and change prices or availability.

- Manage categories, featured products, display order and delivery zones.

- Changes must appear on the public website without redeployment.

## Order management

Store order reference, customer details, items, quantities, original prices, delivery fee, total, dates, attribution and notes. Historical prices must remain unchanged when catalogue prices change.

Order statuses: Pending, Confirmed, Processing, Out for delivery, Delivered, Cancelled. Payment statuses: Unpaid, Partially paid, Paid, Refunded. Record payments manually; no online payment gateway is required.

Allow administrators to search, filter, export CSV, call or WhatsApp customers, copy numbers, update statuses, adjust delivery fees with an audit trail and schedule follow-ups.

## Customers and enquiries (CRM)

Maintain one customer directory using normalised phone numbers. Show contact details, order history, amount spent, marketing source, notes, interactions and follow-up dates. Identify prospects, new and returning customers.

Provide a simple enquiry form and allow manual entry of WhatsApp enquiries. Enquiry statuses: New, Contacted, Follow-up, Converted and Closed. Link converted enquiries to orders without duplicating customers.

## Website settings

Manage logo, business contacts, WhatsApp number, social links, homepage content, announcements, delivery fees, policies and optional minimum order or free-delivery threshold. Keep private integration credentials on the server.

# 9. Advertising, analytics and SEO

## Meta Pixel and Conversions API

Integrate browser and server tracking from launch. Use matching event names and IDs to prevent duplicate events.

PageView — Page visit.

ViewContent — Product viewed.

AddToCart — Product added to bag.

InitiateCheckout — Checkout started.

Lead — Valid order request or enquiry saved.

WhatsAppClick — WhatsApp continuation clicked (custom event).

Purchase — Full payment confirmed by administrator.

Purchase must never fire merely because an order is submitted. Prevent repeated purchase events. Optional qualified/disqualified lead events must be validated against the Meta dataset.

## Advertising attribution

Preserve campaign, source, medium, creative and audience identifiers (UTMs), landing page, referrer and permitted Meta click/browser identifiers. Display attribution on orders so the owner can identify advertisements that generate sales.

## Website analytics

Track visitors, sessions, product views, bag additions, checkout starts, leads, WhatsApp clicks, paid orders, abandonment, device types, traffic sources and revenue by source. Exclude admin/test traffic where possible and respect consent choices.

## SEO

Use descriptive URLs, page titles, meta descriptions, sitemap, robots.txt, canonical URLs, product structured data, social sharing previews, image alt text and a custom 404 page. Support Google Search Console.

# 10. Technology, security and performance

## Technology stack

Next.js App Router, TypeScript and Tailwind CSS for the website; Next.js server routes for backend operations; Firebase Firestore for data, Firebase Authentication for admin login, Firebase Storage for images and Firebase Admin SDK for secure server access. Host on Vercel and use GitHub for version control.

## Database

Collections: products, categories, orders, customers, enquiries, deliveryZones, siteSettings, adminUsers, analyticsEvents, conversionEvents, customerInteractions, orderCounters and auditLogs. Use a retention policy for analytics data.

## Security

- Protect admin pages and API endpoints with authentication and role checks. No public admin registration.

- Only published products, enabled categories and approved settings are publicly readable. Customer and order data remain private.

- Validate all public submissions on the server. Use rate limiting, honeypots and bot challenges where necessary.

- Prevent duplicate orders with server-side idempotency and submission locking. Generate unique references safely.

- Keep Firebase private keys and Meta access tokens in server environment variables, never in GitHub or client code.

- Collect only necessary customer data; respect privacy and Ghana’s Data Protection Act, 2012 (Act 843). Do not silently collect incomplete checkout details.

## Performance and accessibility

Optimise images, caching, loading and database queries. Aim for mobile Lighthouse performance of 90+, LCP of 2.5 seconds or less, INP of 200 ms or less and CLS of 0.1 or less. These are testing targets, not guarantees. Use readable text, accessible forms, adequate contrast and touch-friendly controls; aim for WCAG 2.2 AA.

# 11. Implementation and launch

## Development phases

- Phase 1: Set up project, Firebase, branding, homepage and product catalogue.

- Phase 2: Build shopping bag, checkout, delivery calculation and WhatsApp ordering.

- Phase 3: Build secure admin dashboard, product management, orders, customers and enquiries.

- Phase 4: Integrate Meta tracking, attribution and website analytics.

- Phase 5: Test security, mobile usability, performance and conversion events; deploy to production.

## Launch acceptance checklist

- All storefront and admin pages work on mobile and desktop.

- Product changes appear publicly; unavailable items cannot be ordered.

- Bag persists, delivery fees are correct and guest checkout works.

- Orders save before WhatsApp opens; retries do not duplicate orders.

- Admin access is protected and customer data is private.

- Meta events and attribution work; Purchase fires only once after full payment.

- SEO, image loading, accessibility and performance are tested.

## Success measures

Monitor cost per lead, customer acquisition cost, website order conversion rate, lead-to-paid-sale rate, average order value, abandonment, repeat purchases, return on ad spend and net contribution. Set targets after collecting real data.

## Not included in version 1

Online payments, customer accounts, live delivery tracking, mobile apps, stock quantity tracking, loyalty programmes, automated WhatsApp messaging and advanced accounting.

## Information required before launch

Logo and brand colours; actual product names, sizes, prices, photographs and food information; WhatsApp number and contacts; delivery zones and fees; domain; Meta dataset ID and access token; privacy, delivery and return policies. All sample prices and names in this PRD are illustrative.
