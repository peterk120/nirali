'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CategoryItem {
  name: string;
  image: string;
  href: string;
}

interface OccasionEditItem {
  label: string;
  sub: string;
  href: string;
}

const categories: CategoryItem[] = [
  { name: 'Earrings', image: '/logo/earing.jpg', href: '/jewellery/earrings' },
  { name: 'Necklaces', image: '/img/HERITAGE.jpg', href: '/jewellery/necklaces' },
  { name: 'Bangles', image: '/img/MINIMAL.jpg', href: '/jewellery/bangles' },
  { name: 'Bridal Sets', image: '/img/Complete_Bridal_Sets.jpeg', href: '/jewellery/bridal' },
  { name: 'Rings', image: '/img/banner 2.webp', href: '/jewellery/rings' },
  { name: 'Maang Tikka', image: '/img/banner 1.webp', href: '/jewellery/hair' },
];

const occasionEdits: OccasionEditItem[] = [
  { label: 'Demi-Fine Essentials', sub: 'Everyday Heirloom', href: '/jewellery?sort=price-low' },
  { label: 'Office & Minimal', sub: 'Sleek & Sculpted', href: '/jewellery' },
  { label: 'Festive & Sangeet', sub: 'Kundan & Pearl', href: '/jewellery/necklaces' },
  { label: 'Royal Bridal', sub: 'Complete Sets', href: '/jewellery/bridal' },
];

export default function CuratedCategories() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;
    const step = Math.max(280, container.clientWidth * 0.52);
    container.scrollBy({
      left: direction === 'right' ? step : -step,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-12 md:py-16 bg-brand-cream border-b border-[#C8C1B8]/50">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Editorial Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 md:mb-10">
          <div className="text-center md:text-left">
            <span className="text-[11px] uppercase tracking-[0.2em] text-brand-silver-deep font-semibold block mb-2.5">
              Curated Categories
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-brand-dark">
              Shop by Category
            </h2>
          </div>

          {/* Subtle Editorial Scroll Controls */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="Scroll categories left"
              className="w-10 h-10 border border-[#C8C1B8] rounded-[2px] flex items-center justify-center text-brand-dark hover:border-brand-emerald hover:text-brand-emerald transition-colors duration-500"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="Scroll categories right"
              className="w-10 h-10 border border-[#C8C1B8] rounded-[2px] flex items-center justify-center text-brand-dark hover:border-brand-emerald hover:text-brand-emerald transition-colors duration-500"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* 4 Tall Sharp-Edged 3:4 Portrait Cards (Scrollable for More) */}
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-6 lg:gap-7 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-2"
        >
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={cat.href as any}
              className="group w-[68%] sm:w-[44%] lg:w-[calc(25%-21px)] shrink-0 snap-start flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full rounded-[2px] overflow-hidden border border-[#C8C1B8]/70 bg-warm-alabaster">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 68vw, (max-width: 1024px) 44vw, 25vw"
                  className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="pt-4 inline-flex flex-col items-start">
                <span className="font-body text-xs sm:text-[13px] font-semibold text-brand-dark tracking-[0.14em] uppercase transition-colors duration-500 group-hover:text-brand-emerald">
                  {cat.name}
                </span>
                <span className="mt-1.5 h-px w-0 bg-[#C8C1B8] group-hover:w-full transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]" />
              </div>
            </Link>
          ))}
        </div>

        {/* Borderless Editorial Text Columns with Thin Hairline Dividers */}
        <div className="mt-8 md:mt-10 pt-6 md:pt-8 border-t border-[#C8C1B8]/60 grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 lg:divide-x lg:divide-[#C8C1B8]/60">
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
