import { notFound } from 'next/navigation';
import { publishedCatalog, publicProduct, publicCategory } from '@/lib/catalog';
import { productMetadata, productSchema, breadcrumbs, NO_INDEX } from '@/lib/seo';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { ProductDetailView } from '@/components/ProductDetailView';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return publishedCatalog().products.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const product = publicProduct((await params).slug);
  return product ? productMetadata(product) : { ...NO_INDEX, title: 'Product not found' };
}
export default async function ProductPage({ params }: Props) {
  const product = publicProduct((await params).slug);
  if (!product) notFound();
  const category = publicCategory(product.categorySlug);
  const trail = [{ name: 'Shop', path: '/' }, ...(category ? [{ name: category.name, path: `/category/${category.slug}` }] : []), { name: product.name, path: `/product/${product.slug}` }];
  return <><SeoJsonLd data={productSchema(product)} /><SeoJsonLd data={breadcrumbs(trail)} /><ProductDetailView slug={product.slug} /></>;
}
