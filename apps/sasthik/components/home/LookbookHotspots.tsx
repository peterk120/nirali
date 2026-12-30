'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/lib/stores/cartStore';

interface HotspotItem {
  id: string;
  label: string;
  name: string;
  price: number;
  detail: string;
  image: string;
  xPercent: number;
  yPercent: number;
  href: string;
}

const hotspots: HotspotItem[] = [
  {
    id: 'hs-choker',
    label: 'Temple Choker',
    name: 'Heirloom Kemp Short Necklace',
    price: 1199,
    detail: '1-Micron antique gold · Hand-set kemp stones',
    image: '/img/Complete_Bridal_Sets.jpeg',
    xPercent: 48,
    yPercent: 47,
    href: '/jewellery/necklaces',
  },
  {
    id: 'hs-haar',
    label: 'Long Bridal Haar',
    name: 'Royal Peacock Temple Haram',
    price: 1499,
    detail: 'Full bridal length · Adjustable silk dori',
    image: '/img/HERITAGE.jpg',
    xPercent: 48,
    yPercent: 86,
    href: '/jewellery/bridal',
  },
  {
    id: 'hs-jhumka',
    label: 'Matching Jhumkas',
    name: 'Temple Bell Jhumka Pair',
    price: 599,
    detail: '4.5 cm drop · Lightweight pearl-finish bell',
    image: '/logo/earing.jpg',
    xPercent: 18,
    yPercent: 90,
    href: '/jewellery/earrings',
  },
];

export default function LookbookHotspots() {
  const [activeSpot, setActiveSpot] = useState<HotspotItem>(hotspots[0]);
  const { addItem, openDrawer } = useCartStore();

  const handleAcquire = async (item: HotspotItem) => {
    await addItem({
      productId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      image: item.image,
      rentalDays: 1,
    });
    openDrawer();
  };

  return (
    <section className="py-10 md:py-14 lg:py-16 bg-brand-cream border-y border-silver-border">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left: Uncropped Portrait Frame capped so it fits inside laptop viewport */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[320px] sm:max-w-[360px] lg:max-w-[380px] rounded-2xl overflow-hidden border border-silver-border bg-warm-alabaster">
              <Image
                src="/img/Complete_Bridal_Sets.jpeg"
                alt="Bridal portrait lookbook with interactive jewellery hotspots"
                width={800}
                height={1060}
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="w-full h-auto block"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent pointer-events-none" />

              {hotspots.map((spot) => {
                const isActive = activeSpot.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveSpot(spot)}
                    aria-label={`Inspect ${spot.name}`}
                    style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                  >
                    <span className="relative flex h-7 w-7 items-center justify-center">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-silver opacity-65" />
                      <span
                        className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white transition-transform duration-300 ${
                          isActive ? 'bg-brand-emerald scale-125' : 'bg-brand-silver-deep group-hover:scale-110'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Editorial Story + Selected Piece Card */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs uppercase tracking-[0.08em] text-brand-silver-deep font-semibold block mb-2">
                Interactive Editorial · Shop the Look
              </span>
              <h2 className="font-heading text-3xl md:text-5xl font-semibold text-brand-dark leading-[1.12]">
                Shop the <span className="italic text-brand-silver-deep">Bridal Portrait</span>
              </h2>
              <p className="text-sm md:text-base text-gray-600 mt-3 max-w-lg leading-relaxed">
                Tap any pulsing dot on the portrait—or select a piece below—to inspect and acquire the exact jewellery from this bridal look.
              </p>
            </div>

            {/* Piece Selector Pills */}
            <div className="flex flex-wrap gap-2.5">
              {hotspots.map((spot) => {
                const isActive = activeSpot.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveSpot(spot)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.08em] border transition-colors ${
                      isActive
                        ? 'bg-brand-emerald text-white border-brand-emerald'
                        : 'bg-warm-alabaster text-brand-dark border-silver-border hover:border-brand-emerald'
                    }`}
                  >
                    {spot.label}
                  </button>
                );
              })}
            </div>

            {/* Active Piece Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSpot.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="bg-warm-alabaster border border-silver-border rounded-2xl p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-20 h-24 rounded-xl overflow-hidden border border-silver-border bg-brand-cream shrink-0 relative">
                    <Image
                      src={activeSpot.image}
                      alt={activeSpot.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-grow min-w-0">
                    <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-brand-silver-deep">
                      {activeSpot.label}
                    </span>
                    <h3 className="font-heading text-2xl font-semibold text-brand-dark leading-tight mt-0.5">
                      {activeSpot.name}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1">{activeSpot.detail}</p>
                    <p className="text-lg font-semibold text-brand-dark mt-2 tabular-nums">
                      ₹{activeSpot.price.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-5">
                  <Link
                    href={activeSpot.href as any}
                    className="py-3 rounded-full border border-brand-dark text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 hover:bg-brand-dark hover:text-white transition-colors"
                  >
                    Explore <ArrowRight size={13} />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleAcquire(activeSpot)}
                    className="py-3 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-2 hover:bg-brand-emerald-dark transition-colors"
                  >
                    <ShoppingBag size={14} /> Acquire Piece
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
