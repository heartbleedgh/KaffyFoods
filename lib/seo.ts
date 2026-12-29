import type { Metadata } from 'next';
import { publishedCatalog, productImagePath } from './catalog';
import { getEffectivePrice } from './store-logic';
import type { Category, Product } from './types';
import { OFFICIAL_ORDER_CONTACT } from './order-contact';

export const BRAND = 'Kaffy Foodz & Spices';
export const DEFAULT_SITE_URL = 'https://kaffy-foods.vercel.app';
// Only override when the branded domain is actually connected and working.
export function canonicalOrigin(configured = process.env.KAFFY_CANONICAL_URL): string {
  try {
    const url = new URL(configured || DEFAULT_SITE_URL);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.origin;
  } catch { /* Keep the known public production origin. */ }
  return DEFAULT_SITE_URL;
}

export function siteUrl(path = '/') {
  return new URL(path, canonicalOrigin()).href;
}

export const HOME_TITLE = 'Buy Ghanaian Shito, Spices & Food Online';
export const HOME_DESCRIPTION = 'Shop Ghanaian shito in three jar sizes, spices and pantry foods from Kaffy Foodz & Spices. Choose your favourites and confirm your order on WhatsApp.';
export const NO_INDEX: Metadata = { robots: { index: false, follow: false } };

function cleanText(value: string | undefined, limit: number) {
  return (value || '').replace(/\s+/g, ' ').trim().slice(0, limit).trim();
}

export function productSeo(product: Product) {
  const title = cleanText(product.seoTitle, 85) || cleanText(`Buy ${product.name} (${product.weightLabel})`, 85);
  const description = cleanText(product.seoDescription, 160) ||
    cleanText(product.description, 160) ||
    cleanText(`Shop ${product.name}, ${product.weightLabel}, from Kaffy Foodz & Spices. Confirm your order on WhatsApp.`, 160);
  return { title, description };
}

export function pageMetadata(title: string, description: string, path: string, image = '/share/brand'): Metadata {
  const url = siteUrl(path);
  const fullTitle = `${title} | ${BRAND}`;
  return {
    title, description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle, description, url, type: 'website', locale: 'en_GH', siteName: BRAND,
      images: [{ url: siteUrl(image), width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [siteUrl(image)] },
  };
}

export function productMetadata(product: Product): Metadata {
  const { title, description } = productSeo(product);
  return pageMetadata(title, description, `/product/${product.slug}`, `/share/${product.slug}`);
}

export function categoryMetadata(category: Category): Metadata {
  const titles: Record<string, string> = { shito: 'Buy Ghanaian Shito Online', spices: 'Shop Ghanaian Spices Online', 'food-products': 'Shop Ghanaian Food Products' };
  return pageMetadata(titles[category.slug] || `Shop ${category.name}`, cleanText(category.description, 160) || `Browse ${category.name} from Kaffy Foodz & Spices.`, `/category/${category.slug}`);
}

export function productSchema(product: Product) {
  const url = siteUrl(`/product/${product.slug}`);
  const image = productImagePath(product);
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description || productSeo(product).description,
    url,
    sku: product.id,
    brand: { '@type': 'Brand', name: BRAND },
    // Do not claim that a logo or packaging mock-up is a real product photograph.
    ...(image ? { image: [siteUrl(image)] } : {}),
    offers: {
      '@type': 'Offer', url, priceCurrency: 'GHS', price: getEffectivePrice(product),
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@id': `${siteUrl()}#organization` },
    },
  };
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org', '@type': 'Organization',
    '@id': `${siteUrl()}#organization`, name: BRAND, url: siteUrl(),
    logo: siteUrl('/assets/kaffy-logo.webp'), foundingDate: '2021-03-08',
    contactPoint: { '@type': 'ContactPoint', telephone: '+' + OFFICIAL_ORDER_CONTACT.whatsappNumber, contactType: 'customer service', areaServed: 'GH' },
  };
}

export function breadcrumbs(items: Array<{ name: string; path: string }>) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: siteUrl(item.path) })),
  };
}

export function sitemapPaths() {
  const { products, categories } = publishedCatalog();
  return [
    '/', '/about', '/contact', '/policies/privacy', '/policies/delivery-returns',
    ...categories.map(category => `/category/${category.slug}`),
    ...products.map(product => `/product/${product.slug}`),
  ];
}
