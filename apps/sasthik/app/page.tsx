import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, CheckCircle, Sparkles, Award, Gift
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/lib/api';
import HeroCarousel from '@/components/home/HeroCarousel';
import CuratedCategories from '@/components/home/CuratedCategories';
import LookbookHotspots from '@/components/home/LookbookHotspots';
import InMotionStories from '@/components/home/InMotionStories';
import ClientReviewsStrip from '@/components/home/ClientReviewsStrip';
import FestiveCrackersBackdrop from '@/components/home/FestiveCrackersBackdrop';
import SubscriptionForm from '@/components/home/SubscriptionForm';

export const metadata: Metadata = {
  title: 'Niralisai — Artisanal Indian Jewelry & Bridal Sets',
  description:
    'Explore our exquisite collection of premium Indian jewelry, from temple sets to modern minimal pieces. Tarnish-resistant, hypoallergenic, and crafted for your special moments.',
};

export default async function HomePage() {
  const response = await getProducts({ limit: 8 });

  const allProducts =
    response.success && response.data && 'data' in response.data
      ? response.data.data
      : Array.isArray(response.data)
      ? response.data
      : [];

  const trendingProducts = allProducts.slice(0, 4);
  const bestsellers = allProducts.length > 4 ? allProducts.slice(4, 8) : [];

  return (
    <div className="flex flex-col bg-warm-alabaster overflow-x-clip">
      {/* 1. Hero Split-Showcase */}
      <HeroCarousel />

      {/* 2. Curated Categories + Editorial Occasion Columns */}
      <CuratedCategories />

      {/* 3. Trending Collection */}
      <section className="py-10 md:py-14 lg:py-16 bg-warm-alabaster">
        <div className="container mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6 md:mb-8">
            <div>
              <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
                Curated For You
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
                Trending This Week
              </h2>
            </div>
            <Link
              href="/jewellery"
              className="font-body text-xs md:text-sm font-semibold tracking-[0.08em] uppercase text-brand-teal hover:text-brand-teal-dark transition-colors flex items-center gap-2"
            >
              View All Collection <ArrowRight size={15} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-8">
            {trendingProducts.map((product: any) => (
              <ProductCard key={product.id || product._id} {...product} id={product.id || product._id} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Interactive Bridal Portrait Hotspots */}
      <LookbookHotspots />

      {/* 5. Bestsellers (only shown when distinct products exist) */}
      {bestsellers.length > 0 && (
        <section className="py-10 md:py-14 lg:py-16 bg-warm-alabaster border-b border-silver-border">
          <div className="container mx-auto px-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-6 md:mb-8">
              <div>
                <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
                  Customer Favorites
                </span>
                <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
                  Most Loved Bestsellers
                </h2>
              </div>
              <Link
                href="/jewellery"
                className="font-body text-xs md:text-sm font-semibold tracking-[0.08em] uppercase text-brand-teal hover:text-brand-teal-dark transition-colors flex items-center gap-2"
              >
                Shop Bestsellers <ArrowRight size={15} />
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-8">
              {bestsellers.map((product: any) => (
                <ProductCard key={product.id || product._id} {...product} id={product.id || product._id} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Shoppable Video Stories ("In Motion") */}
      <InMotionStories />

      {/* 7. Unified Craftsmanship & Unboxing Standard */}
      <section className="py-12 md:py-16 lg:py-20 bg-brand-cream border-b border-silver-border">
        <div className="container mx-auto px-6 text-center mb-10 md:mb-12">
          <span className="text-xs tracking-[0.14em] uppercase font-semibold text-brand-rose-deep mb-2 block">
            Artisanal Craftsmanship &amp; Packaging
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-2.5">
            The Niralisai Standard
          </h2>
          <p className="font-body text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Hand-finished with 1-micron anti-tarnish micro-gold plating and delivered in our signature velvet keepsake box.
          </p>
        </div>

        <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-y-10 lg:gap-y-0 lg:divide-x lg:divide-[#C8C1B8]/60">
          {[
            {
              num: '01',
              title: 'Micro-Gold Plating',
              sub: '1-micron anti-tarnish micro-gold e-coating that preserves rich antique lustre for years.',
              icon: Sparkles,
              highlight: '1-Micron Finish',
            },
            {
              num: '02',
              title: 'Hypoallergenic Base',
              sub: 'Crafted on 100% nickel-free and lead-free brass alloy, gentle on sensitive skin.',
              icon: CheckCircle,
              highlight: 'Skin Safe',
            },
            {
              num: '03',
              title: '3-Stage Quality Check',
              sub: 'Each clasp, stone setting, and polish is hand-inspected prior to dispatch.',
              icon: Award,
              highlight: 'Certified Craft',
            },
            {
              num: '04',
              title: 'Velvet Keepsake Box',
              sub: 'Delivered in a cushioned velvet box with suede pouch, care card, and wax-sealed note.',
              icon: Gift,
              highlight: 'Gift-Ready Unboxing',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2.5 mb-4 text-brand-teal">
                <span className="font-heading italic text-lg text-brand-silver-deep tabular-nums">
                  {item.num}
                </span>
                <span className="h-px w-4 bg-[#C8C1B8]" />
                <item.icon size={18} strokeWidth={1.25} />
              </div>
              <span className="text-[11px] tracking-[0.12em] uppercase font-semibold text-brand-rose-deep mb-1.5">
                {item.highlight}
              </span>
              <h3 className="font-heading text-2xl font-semibold mb-2 text-brand-dark">
                {item.title}
              </h3>
              <p className="font-body text-sm text-gray-600 leading-relaxed max-w-xs">
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Client Stories & Collector Notes */}
      <ClientReviewsStrip />

      {/* 9. Newsletter Signup */}
      <section className="bg-brand-teal py-10 md:py-14 relative overflow-hidden">
        <FestiveCrackersBackdrop />
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
          <div className="text-white text-center md:text-left flex flex-col gap-2">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold">
              Join the Sparkle Club
            </h2>
            <p className="font-body text-white/90 tracking-wide text-sm md:text-base">
              Get 10% off your first order &amp; weekly new arrival alerts.
            </p>
          </div>
          <SubscriptionForm />
        </div>
      </section>
    </div>
  );
}
