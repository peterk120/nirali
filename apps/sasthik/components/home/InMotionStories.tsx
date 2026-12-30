'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ShoppingBag, X } from 'lucide-react';
import { useCartStore } from '@/lib/stores/cartStore';

interface StoryReel {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  price: number;
  image: string;
}

const storyReels: StoryReel[] = [
  {
    id: 'reel-jhumka',
    tag: 'In Motion · 4s',
    title: 'Swaying Temple Jhumkas',
    subtitle: 'Hand-strung pearl drops catching warm light',
    price: 599,
    image: '/logo/earing.jpg',
  },
  {
    id: 'reel-choker',
    tag: 'In Motion · 4s',
    title: 'Kundan Bridal Choker',
    subtitle: 'Close-up clasp & antique micro-gold lustre',
    price: 1499,
    image: '/img/Complete_Bridal_Sets.jpeg',
  },
  {
    id: 'reel-heritage',
    tag: 'In Motion · 4s',
    title: 'Nizami Layered Haar',
    subtitle: 'Artisanal stone setting from every angle',
    price: 1299,
    image: '/img/HERITAGE.jpg',
  },
  {
    id: 'reel-minimal',
    tag: 'In Motion · 4s',
    title: 'Everyday Sleek Cuffs',
    subtitle: 'Featherlight daily luxury in motion',
    price: 499,
    image: '/img/MINIMAL.jpg',
  },
];

export default function InMotionStories() {
  const [activeReel, setActiveReel] = useState<string | null>(null);
  const { addItem, openDrawer } = useCartStore();

  const handleQuickAdd = async (reel: StoryReel, e: React.MouseEvent) => {
    e.stopPropagation();
    await addItem({
      productId: reel.id,
      name: reel.title,
      price: reel.price,
      quantity: 1,
      image: reel.image,
      rentalDays: 1,
    });
    openDrawer();
  };

  return (
    <section className="py-10 md:py-14 bg-warm-alabaster border-b border-silver-border">
      <div className="container mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 md:mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
              Shoppable Studio Stories
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
              Jewellery In Motion
            </h2>
          </div>
          <p className="text-xs text-gray-600">
            Tap any story to reveal Quick Add to Bag.
          </p>
        </div>

        <div className="flex gap-4 md:gap-6 overflow-x-auto no-scrollbar pb-2">
          {storyReels.map((reel) => {
            const isSelected = activeReel === reel.id;
            return (
              <div
                key={reel.id}
                onClick={() => setActiveReel(isSelected ? null : reel.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setActiveReel(isSelected ? null : reel.id)}
                aria-label={`Open ${reel.title} story`}
                className="relative w-52 sm:w-56 md:w-auto md:flex-1 aspect-[3/4] max-h-[360px] rounded-2xl overflow-hidden border border-silver-border bg-brand-cream shrink-0 cursor-pointer group"
              >
                <Image
                  src={reel.image}
                  alt={reel.title}
                  fill
                  sizes="(max-width: 768px) 250px, 25vw"
                  className="object-cover transition-transform duration-[4000ms] ease-in-out group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/20" />

                {/* Top Story Pill */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-dark/65 backdrop-blur-sm text-[10px] uppercase tracking-[0.08em] text-white font-semibold">
                    <Play size={10} className="fill-white" /> {reel.tag}
                  </span>
                </div>

                {/* Default Caption */}
                {!isSelected && (
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="font-heading text-xl font-semibold leading-tight">{reel.title}</p>
                    <p className="text-[11px] text-white/85 mt-1">{reel.subtitle}</p>
                  </div>
                )}

                {/* Floating Shoppable Mini-Card */}
                <AnimatePresence>
                  {isSelected && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute bottom-3 left-3 right-3 bg-warm-alabaster/95 backdrop-blur-md border border-silver-border rounded-xl p-3.5 z-20"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-heading text-base font-semibold text-brand-dark leading-tight">
                          {reel.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveReel(null)}
                          aria-label="Close story card"
                          className="text-gray-500 hover:text-brand-dark"
                        >
                          <X size={14} />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-brand-teal-dark tabular-nums mb-3">
                        ₹{reel.price.toLocaleString()}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAdd(reel, e)}
                        className="w-full py-2.5 rounded-full bg-brand-teal text-white text-[11px] font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 hover:bg-brand-teal-dark transition-colors"
                      >
                        <ShoppingBag size={13} /> Quick Add to Bag
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
