import type { MetadataRoute } from 'next';
import { sitemapPaths, siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map(path => ({ url: siteUrl(path) }));
}
