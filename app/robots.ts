import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/seo';

// Utility pages carry noindex. They must be crawlable for crawlers to see it;
// robots.txt is not a security boundary.
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: '*', allow: '/' }], sitemap: siteUrl('/sitemap.xml') };
}
