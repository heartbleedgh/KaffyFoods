import type { MetadataRoute } from 'next';
import { INITIAL_STORE_STATE } from '@/lib/seed-data';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.APP_URL || 'https://kaffyfoodz.com';
  const staticRoutes = [
    '',
    '/shop',
    '/about',
    '/contact',
    '/policies/privacy',
    '/policies/delivery-returns',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const categoryRoutes = INITIAL_STORE_STATE.categories.map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = INITIAL_STORE_STATE.products
    .filter((p) => p.status === 'published')
    .map((p) => ({
      url: `${baseUrl}/product/${p.slug}`,
      lastModified: new Date(),
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
