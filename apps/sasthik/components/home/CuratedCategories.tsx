'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

interface CategoryItem {
  name: string;
  tag: string;
  image: string;
  href: string;
}

interface OccasionEditItem {
  label: string;
  sub: string;
  href: string;
}

const categories: CategoryItem[] = [
  { name: 'Earrings', tag: 'Jhumkas & Studs', image: '/logo/earing.jpg', href: '/jewellery/earrings' },
  { name: 'Necklaces', tag: 'Chokers & Haars', image: '/img/HERITAGE.jpg', href: '/jewellery/necklaces' },
  { name: 'Bangles', tag: 'Kadas & Cuffs', image: '/img/MINIMAL.jpg', href: '/jewellery/bangles' },
  { name: 'Bridal Sets', tag: 'Trousseau Edit', image: '/img/Complete_Bridal_Sets.jpeg', href: '/jewellery/bridal' },
  { name: 'Rings', tag: 'Statement & Minimal', image: '/img/banner 2.webp', href: '/jewellery/rings' },
  { name: 'Maang Tikka', tag: 'Hair Adornments', image: '/img/banner 1.webp', href: '/jewellery/hair' },
];

const occasionEdits: OccasionEditItem[] = [
  { label: 'Demi-Fine Essentials', sub: 'Everyday Heirloom', href: '/jewellery?sort=price-low' },
  { label: 'Office & Minimal', sub: 'Sleek & Sculpted', href: '/jewellery' },
  { label: 'Festive & Sangeet', sub: 'Kundan & Pearl', href: '/jewellery/necklaces' },
  { label: 'Royal Bridal', sub: 'Complete Sets', href: '/jewellery/bridal' },
];

export default function CuratedCategories() {
  return (
    <section className="py-12 md:py-16 bg-brand-cream border-b border-silver-border">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Modern Editorial Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 md:mb-10">
          <div>
            <span className="text-[11px] uppercase tracking-[0.18em] text-brand-silver-deep font-semibold block mb-1.5">
              Curated Categories
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/jewellery"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-brand-emerald hover:text-brand-emerald-dark transition-colors self-start sm:self-auto"
          >
            Explore Full Edit <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* Modern Borderless Lookbook Cards (2-col Mobile, 3-col Tablet, 6-col Desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4 md:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href as any}
              className="group relative aspect-[3/4] rounded-2xl overflow-hidden bg-warm-alabaster shadow-[0_10px_28px_-18px_rgba(17,28,26,0.28)]"
            >
              <Image
                src={cat.image}
                alt={cat.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
                className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              />
              <div
                className="absolute inset-0 transition-opacity duration-500"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(17,28,26,0) 42%, rgba(17,28,26,0.78) 100%)',
                }}
              />

              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2 text-white">
                <div className="min-w-0">
                  <span className="block text-[10px] uppercase tracking-[0.12em] text-white/75 font-medium truncate">
                    {cat.tag}
                  </span>
                  <span className="block font-heading text-lg sm:text-xl font-semibold leading-tight mt-0.5">
                    {cat.name}
                  </span>
                </div>
                <span className="w-7 h-7 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-brand-emerald">
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Clean Editorial Occasion Strip */}
        <div className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-[#C8C1B8]/60 grid grid-cols-2 lg:grid-cols-4 gap-y-5 lg:gap-y-0 lg:divide-x lg:divide-[#C8C1B8]/60">
          {occasionEdits.map((edit) => (
            <Link
              key={edit.label}
              href={edit.href as any}
              className="group px-3 sm:px-6 py-1 flex flex-col items-center text-center justify-center"
            >
              <span className="font-heading text-lg sm:text-xl font-semibold text-brand-dark leading-snug group-hover:text-brand-emerald transition-colors duration-500">
                {edit.label}
              </span>
              <span className="mt-1 font-body text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-medium">
                {edit.sub}
              </span>
              <span className="mt-2 h-px w-8 bg-[#C8C1B8] group-hover:w-16 group-hover:bg-brand-emerald transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
