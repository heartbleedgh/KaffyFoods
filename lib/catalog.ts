import { INITIAL_STORE_STATE } from './seed-data';
import type { Category, Product } from './types';

export const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

export function publishedCatalog(
  products: Product[] = INITIAL_STORE_STATE.products,
  categories: Category[] = INITIAL_STORE_STATE.categories
) {
  const enabledCategories = categories.filter(category => category.enabled && isSlug(category.slug));
  const enabled = new Set(enabledCategories.map(category => category.slug));
  return {
    categories: enabledCategories,
    products: products.filter(product => product.status === 'published' && isSlug(product.slug) && enabled.has(product.categorySlug)),
  };
}

export const publicProduct = (slug: string) => publishedCatalog().products.find(product => product.slug === slug);
export const publicCategory = (slug: string) => publishedCatalog().categories.find(category => category.slug === slug);

// Until the shared catalogue is configured, locally created items are previewable
// in the administrator's browser only. Never expose those links as indexable pages.
export const productHref = (product: Pick<Product, 'slug'>) =>
  `${publicProduct(product.slug) ? '/product/' : '/product-preview/'}${encodeURIComponent(product.slug)}`;

export function productImagePath(product: Pick<Product, 'imagePath'>) {
  const path = product.imagePath;
  return typeof path === 'string' && /^\/assets\/products\/[a-zA-Z0-9_-]+\.(?:webp|jpg|jpeg|png)$/.test(path) ? path : undefined;
}
