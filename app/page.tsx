import { BRAND, HOME_TITLE, HOME_DESCRIPTION, pageMetadata } from '@/lib/seo';
import { CatalogView } from '@/components/CatalogView';

export const metadata = { ...pageMetadata(HOME_TITLE, HOME_DESCRIPTION, '/'), title: { absolute: `${HOME_TITLE} | ${BRAND}` } };

export default function HomePage() {
  return <CatalogView />;
}
