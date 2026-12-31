'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ShoppingBag, X, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const touchStartX = useRef(0);
  const { addItem, openDrawer } = useCartStore();

  const nextReel = () => {
    setShowQuickAdd(false);
    setActiveIndex((prev) => (prev + 1) % storyReels.length);
  };

  const prevReel = () => {
    setShowQuickAdd(false);
    setActiveIndex((prev) => (prev - 1 + storyReels.length) % storyReels.length);
  };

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

  const currentReel = storyReels[activeIndex];

  return (
    <section className="py-10 md:py-14 bg-warm-alabaster border-b border-silver-border overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Desktop Header (md and up) */}
        <div className="hidden md:flex items-end justify-between gap-3 mb-8">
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

        {/* Desktop 4-Column Row (md and up — unchanged from PC design) */}
        <div className="hidden md:flex gap-6 overflow-x-auto no-scrollbar pb-2">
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
                className="relative flex-1 aspect-[3/4] max-h-[360px] rounded-2xl overflow-hidden border border-silver-border bg-brand-cream shrink-0 cursor-pointer group"
              >
                <Image
                  src={reel.image}
                  alt={reel.title}
                  fill
                  sizes="25vw"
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

        {/* Mobile Header & Stacked Reel Deck (below md only) */}
        <div className="md:hidden">
          <div className="text-center mb-7">
            <span className="text-[11px] uppercase tracking-[0.16em] text-brand-silver-deep font-semibold block mb-1.5">
              Shoppable Studio Stories
            </span>
            <h2 className="font-heading text-3xl font-semibold text-brand-dark mb-1.5">
              Jewellery In Motion
            </h2>
            <p className="text-xs text-brand-silver-deep">
              Swipe or tap arrows to flip through stories · Tap frame for Quick Add
            </p>
          </div>

          <div className="relative max-w-[330px] mx-auto pb-8">
          {/* Top Story Progress Bars */}
          <div className="grid grid-cols-4 gap-1.5 mb-3 px-1">
            {storyReels.map((r, idx) => (
              <button
                key={r.id}
                type="button"
                aria-label={`View story ${idx + 1}: ${r.title}`}
                onClick={() => {
                  setShowQuickAdd(false);
                  setActiveIndex(idx);
                }}
                className="h-1 rounded-full overflow-hidden bg-silver-border transition-colors"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    idx === activeIndex ? 'w-full bg-brand-emerald' : idx < activeIndex ? 'w-full bg-brand-silver' : 'w-0'
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Stacked Deck Container */}
          <div
            className="relative aspect-[3/4] w-full select-none"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              const delta = e.changedTouches[0].clientX - touchStartX.current;
              if (delta < -40) nextReel();
              else if (delta > 40) prevReel();
            }}
          >
            {storyReels.map((reel, idx) => {
              const offset = (idx - activeIndex + storyReels.length) % storyReels.length;
              const isFront = offset === 0;
              if (offset > 2) return null;

              const translateY = offset * 14;
              const scale = 1 - offset * 0.055;
              const zIndex = 30 - offset * 10;
              const opacity = offset === 0 ? 1 : offset === 1 ? 0.85 : 0.65;

              return (
                <motion.div
                  key={reel.id}
                  style={{ zIndex, originY: 0 }}
                  animate={{
                    y: translateY,
                    scale,
                    opacity,
                  }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => {
                    if (isFront) setShowQuickAdd((prev) => !prev);
                    else nextReel();
                  }}
                  className={`absolute inset-0 rounded-2xl overflow-hidden border border-[#C8C1B8] bg-brand-cream shadow-[0_14px_34px_-16px_rgba(17,28,26,0.22)] ${
                    isFront ? 'cursor-pointer' : 'cursor-pointer pointer-events-auto'
                  }`}
                >
                  <Image
                    src={reel.image}
                    alt={reel.title}
                    fill
                    sizes="(max-width: 640px) 330px, 370px"
                    className="object-cover"
                    priority={idx === 0}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />

                  {/* Top Pill */}
                  {isFront && (
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-dark/70 backdrop-blur-sm text-[10px] uppercase tracking-[0.08em] text-white font-semibold">
                        <Play size={9} className="fill-white" /> {reel.tag}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-warm-alabaster/90 text-brand-dark text-[10px] font-semibold tabular-nums">
                        {activeIndex + 1} / {storyReels.length}
                      </span>
                    </div>
                  )}

                  {/* Bottom Caption (when Quick Add is closed) */}
                  {isFront && !showQuickAdd && (
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <p className="font-heading text-2xl font-semibold leading-tight">{reel.title}</p>
                      <p className="text-xs text-white/85 mt-1">{reel.subtitle}</p>
                    </div>
                  )}

                  {/* Floating Quick Add Card */}
                  <AnimatePresence>
                    {isFront && showQuickAdd && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 12 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-3 left-3 right-3 bg-warm-alabaster/95 backdrop-blur-md border border-silver-border rounded-xl p-4 z-40"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="font-heading text-lg font-semibold text-brand-dark leading-tight">
                            {currentReel.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => setShowQuickAdd(false)}
                            aria-label="Close story card"
                            className="text-gray-500 hover:text-brand-dark"
                          >
                            <X size={15} />
                          </button>
                        </div>
                        <p className="text-sm font-semibold text-brand-emerald tabular-nums mb-3">
                          ₹{currentReel.price.toLocaleString()}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(currentReel, e)}
                          className="w-full py-2.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 hover:bg-brand-emerald-dark transition-colors"
                        >
                          <ShoppingBag size={14} /> Quick Add to Bag
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}

            {/* Prev / Next Controls */}
            <button
              type="button"
              onClick={prevReel}
              aria-label="Previous story"
              className="absolute -left-3 sm:-left-12 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-warm-alabaster/95 border border-silver-border flex items-center justify-center text-brand-dark hover:border-brand-emerald hover:text-brand-emerald transition-colors shadow-sm"
            >
              <ChevronLeft size={17} />
            </button>
            <button
              type="button"
              onClick={nextReel}
              aria-label="Next story"
              className="absolute -right-3 sm:-right-12 top-1/2 -translate-y-1/2 z-40 w-9 h-9 rounded-full bg-warm-alabaster/95 border border-silver-border flex items-center justify-center text-brand-dark hover:border-brand-emerald hover:text-brand-emerald transition-colors shadow-sm"
            >
              <ChevronRight size={17} />
            </button>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
