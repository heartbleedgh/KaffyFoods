import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { StorefrontShell } from '@/components/StorefrontShell';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Founded in Ghana on 8 March 2021, Kaffy Foodz & Spices brings authentic Ghanaian shito, natural spices and pantry foods to everyday meals.',
};

export default function AboutPage() {
  return (
    <StorefrontShell>
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-12 lg:py-16">
        <div className="rounded-3xl bg-[#E8EFE7] p-6 sm:p-9 lg:p-12 grid gap-8 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] items-center">
          <div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight text-[#213A2D]">
              About Kaffy Foodz &amp; Spices
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#425748]">
              Rooted in Ghana and established on March 8, 2021, Kaffy Foodz &amp; Spices is passionate about bringing the rich, authentic flavours of Ghanaian cooking to your table.
            </p>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#425748]">
              We specialise in authentic Ghanaian shito, natural spices and wholesome food products. With a focus on carefully selected natural and organic ingredients, we create products that make everyday meals more delicious.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="min-h-12 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#28513C] hover:bg-[#1D3D2D] text-white font-semibold text-sm transition-colors">
                Shop our products <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="min-h-12 inline-flex items-center justify-center px-6 py-3 rounded-xl border border-[#A4B9A5] hover:bg-white font-semibold text-sm text-[#28513C] transition-colors">
                Contact us
              </Link>
            </div>
          </div>
          <div className="w-full max-w-[300px] justify-self-center rounded-2xl bg-white p-5 sm:p-7">
            <Image
              src="/assets/kaffy-logo.webp"
              alt="Kaffy Foodz — Simply Natural"
              width={360}
              height={389}
              priority
              className="w-full h-auto object-contain"
            />
          </div>
        </div>

        <div className="grid gap-7 md:grid-cols-2 md:gap-12 mt-8 sm:mt-12">
          <section>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#213A2D]">Our mission</h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#425748]">
              Our mission is to provide pure, high-quality ingredients that bring the true flavours of nature to your table. We are committed to promoting thoughtful, sustainable eating through the ingredients we source and the care we put into preparing our products.
            </p>
          </section>
          <section className="border-t border-[#E1E8DF] pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-10">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#213A2D]">Simply natural</h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#425748]">
              We believe great food starts with great ingredients. From a spoonful of our shito to a sprinkle of our carefully blended spices, our goal is to help you prepare flavourful meals and enjoy the familiar taste of home.
            </p>
          </section>
        </div>
      </section>
    </StorefrontShell>
  );
}
