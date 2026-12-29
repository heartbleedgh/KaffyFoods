import { notFound } from 'next/navigation';
import { publishedCatalog, publicCategory } from '@/lib/catalog';
import { categoryMetadata, breadcrumbs, NO_INDEX } from '@/lib/seo';
import { CategoryView } from '@/components/CategoryView';
import { SeoJsonLd } from '@/components/SeoJsonLd';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return publishedCatalog().categories.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const category = publicCategory((await params).slug);
  return category ? categoryMetadata(category) : { ...NO_INDEX, title: 'Category not found' };
}
export default async function CategoryPage({ params }: Props) {
  const category = publicCategory((await params).slug);
  if (!category) notFound();
  return <><SeoJsonLd data={breadcrumbs([{ name: 'Shop', path: '/' }, { name: category.name, path: `/category/${category.slug}` }])} /><CategoryView slug={category.slug} /></>;
}
