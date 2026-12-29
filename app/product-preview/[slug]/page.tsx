import { ProductDetailView } from '@/components/ProductDetailView';
import { NO_INDEX } from '@/lib/seo';
export const metadata = { ...NO_INDEX, title: 'Local product preview' };
export default async function Preview({ params }: { params: Promise<{ slug: string }> }) {
  return <ProductDetailView slug={(await params).slug} preview />;
}
