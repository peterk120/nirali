import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight, CheckCircle, Sparkles, Award, Gift
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/lib/api';
import HeroCarousel from '@/components/home/HeroCarousel';
import LookbookHotspots from '@/components/home/LookbookHotspots';
import InMotionStories from '@/components/home/InMotionStories';
import SubscriptionForm from '@/components/home/SubscriptionForm';

export const metadata: Metadata = {
  title: 'Niralisai — Artisanal Indian Jewelry & Bridal Sets',
  description:
    'Explore our exquisite collection of premium Indian jewelry, from temple sets to modern minimal pieces. Tarnish-resistant, hypoallergenic, and crafted for your special moments.',
};

const categories = [
  { name: 'Earrings', image: '/logo/earing.jpg', href: '/jewellery/earrings' },
  { name: 'Necklaces', image: '/img/HERITAGE.jpg', href: '/jewellery/necklaces' },
  { name: 'Bangles', image: '/img/MINIMAL.jpg', href: '/jewellery/bangles' },
  { name: 'Bridal Sets', image: '/img/Complete_Bridal_Sets.jpeg', href: '/jewellery/bridal' },
  { name: 'Rings', image: '/img/banner 2.webp', href: '/jewellery/rings' },
  { name: 'Maang Tikka', image: '/img/banner 1.webp', href: '/jewellery/hair' },
];

const occasionEdits = [
  { label: 'Under ₹499', sub: 'Everyday Steals', href: '/jewellery?sort=price-low' },
  { label: 'Office & Minimal', sub: 'Sleek & Light', href: '/jewellery' },
  { label: 'Festive & Sangeet', sub: 'Kundan & Pearl', href: '/jewellery/necklaces' },
  { label: 'Royal Bridal', sub: 'Complete Sets', href: '/jewellery/bridal' },
];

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

      {/* 2. Curated Categories + Occasion Quick Links */}
      <section className="py-10 md:py-14 lg:py-16 bg-warm-alabaster border-b border-silver-border">
        <div className="container mx-auto px-6">
          <div className="text-center mb-6 md:mb-8">
            <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
              Curated Categories
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
              Shop by Category
            </h2>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-6 gap-4 md:gap-6 mb-8">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                href={cat.href as any}
                className="flex flex-col items-center gap-3 group"
              >
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full overflow-hidden border border-silver-border group-hover:border-brand-teal transition-colors duration-500 bg-brand-cream">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    fill
                    sizes="140px"
                    className="object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                </div>
                <span className="font-body text-xs md:text-sm font-semibold text-brand-dark group-hover:text-brand-teal transition-colors text-center tracking-[0.08em] uppercase">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pt-8 border-t border-silver-border">
            {occasionEdits.map((edit) => (
              <Link
                key={edit.label}
                href={edit.href as any}
                className="px-5 py-4 rounded-2xl border bg-brand-cream text-brand-dark border-champagne-border hover:border-brand-rose-deep flex items-center justify-between group transition-colors duration-500"
              >
                <div>
                  <span className="font-heading text-lg md:text-xl font-semibold block leading-tight">
                    {edit.label}
                  </span>
                  <span className="font-body text-xs text-gray-600 font-medium">
                    {edit.sub}
                  </span>
                </div>
                <ArrowRight size={16} className="shrink-0 text-brand-teal group-hover:translate-x-1 transition-transform duration-500" />
              </Link>
            ))}
          </div>
        </div>
      </section>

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
      <section className="py-10 md:py-14 lg:py-16 bg-brand-cream border-b border-silver-border">
        <div className="container mx-auto px-6 text-center mb-8 md:mb-10">
          <span className="text-xs tracking-[0.08em] uppercase font-semibold text-brand-rose-deep mb-2 block">
            Artisanal Craftsmanship &amp; Packaging
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-2.5">
            The Niralisai Standard
          </h2>
          <p className="font-body text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            Hand-finished with anti-tarnish micro-gold plating and delivered in our signature velvet keepsake box.
          </p>
        </div>

        <div className="container mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {[
            {
              title: 'Micro-Gold Plating',
              sub: 'Multi-micron anti-tarnish e-coating that preserves rich antique lustre for years.',
              icon: Sparkles,
              highlight: '1-Micron Finish',
            },
            {
              title: 'Hypoallergenic Base',
              sub: 'Crafted on 100% nickel-free and lead-free brass alloy, gentle on sensitive skin.',
              icon: CheckCircle,
              highlight: 'Skin Safe',
            },
            {
              title: '3-Stage Quality Check',
              sub: 'Each clasp, stone setting, and polish is hand-inspected prior to dispatch.',
              icon: Award,
              highlight: 'Certified Craft',
            },
            {
              title: 'Velvet Keepsake Box',
              sub: 'Delivered in a cushioned velvet box with suede pouch, care card, and wax-sealed note.',
              icon: Gift,
              highlight: 'Gift-Ready Unboxing',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-warm-alabaster p-7 rounded-2xl border border-silver-border hover:border-brand-silver transition-colors duration-500 flex flex-col items-center text-center"
            >
              <div className="w-12 h-12 bg-teal-light rounded-full flex items-center justify-center text-brand-teal mb-5 border border-silver-border">
                <item.icon size={22} strokeWidth={1.5} />
              </div>
              <span className="text-[11px] tracking-[0.08em] uppercase font-semibold text-brand-rose-deep mb-1.5">
                {item.highlight}
              </span>
              <h3 className="font-heading text-2xl font-semibold mb-2.5 text-brand-dark">
                {item.title}
              </h3>
              <p className="font-body text-sm text-gray-600 leading-relaxed">
                {item.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. Newsletter Signup */}
      <section className="bg-brand-teal py-10 md:py-14 relative overflow-hidden">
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
