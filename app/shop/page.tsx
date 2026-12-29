import { HOME_TITLE, HOME_DESCRIPTION, pageMetadata } from '@/lib/seo';
import { CatalogView } from '@/components/CatalogView';

export const metadata = pageMetadata(HOME_TITLE, HOME_DESCRIPTION, '/');

export default function ShopPage() {
  return <CatalogView />;
}
