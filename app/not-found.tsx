import Link from 'next/link';
import { StorefrontShell } from '@/components/StorefrontShell';

export default function NotFound() {
  return (
    <StorefrontShell>
      <section className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
        <p className="text-xs font-mono-tabular font-semibold text-[#B91C1C]">404</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#213A2D]">
          Page not found
        </h1>
        <p className="text-sm text-stone-600">
          The page or product link you visited does not exist or may have moved.
        </p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href="/"
            className="px-5 py-2.5 bg-[#213A2D] text-white text-sm font-semibold rounded-lg hover:bg-[#28513C] transition-colors"
          >
            Go Home
          </Link>
          <Link
            href="/shop"
            className="px-5 py-2.5 border border-[#E1E8DF] bg-white text-[#213A2D] text-sm font-semibold rounded-lg hover:bg-[#E8EFE7] transition-colors"
          >
            Browse Shop
          </Link>
        </div>
      </section>
    </StorefrontShell>
  );
}
