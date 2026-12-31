'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Star } from 'lucide-react';

const SILK_EASE = [0.22, 1, 0.36, 1] as const;

interface HeroSlide {
  badge: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd: string;
  subtitle: string;
  primaryCta: string;
  primaryHref: string;
  secondaryCta: string;
  secondaryHref: string;
  mainImage: string;
  accentImage: string;
  priceTag: string;
  collectionLabel: string;
}

const heroSlides: HeroSlide[] = [
  {
    badge: 'The Royal Heritage Edit',
    headlineStart: 'Timeless',
    headlineAccent: 'Artisanal',
    headlineEnd: 'Indian Jewellery',
    subtitle:
      'Handcrafted temple, kundan, and modern minimal pieces with tarnish-resistant micro-gold plating — crafted for every celebration.',
    primaryCta: 'Shop Collection',
    primaryHref: '/jewellery',
    secondaryCta: 'Bridal Sets',
    secondaryHref: '/jewellery/bridal',
    mainImage: '/img/HERITAGE.jpg',
    accentImage: '/img/Complete_Bridal_Sets.jpeg',
    priceTag: 'Starting ₹499',
    collectionLabel: 'Heritage Temple Edit',
  },
  {
    badge: 'Modern Muse • Daily Luxury',
    headlineStart: 'Effortless',
    headlineAccent: 'Everyday',
    headlineEnd: 'Sparkle',
    subtitle:
      'Featherlight, skin-friendly, nickel-free designs that elevate your workwear, brunch, and evening looks without compromise.',
    primaryCta: 'Explore Minimal',
    primaryHref: '/jewellery',
    secondaryCta: 'New Arrivals',
    secondaryHref: '/jewellery?sort=newest',
    mainImage: '/img/MINIMAL.jpg',
    accentImage: '/logo/earing.jpg',
    priceTag: '100% Skin-Safe',
    collectionLabel: 'Modern Minimal Edit',
  },
  {
    badge: 'Wedding & Festive Studio',
    headlineStart: 'Curated',
    headlineAccent: 'Bridal',
    headlineEnd: 'Grandeur',
    subtitle:
      'Complete coordinated bridal boxes featuring chokers, jhumkas, maang tikka, and bangles — look royal while paying less.',
    primaryCta: 'Explore Bridal',
    primaryHref: '/jewellery/bridal',
    secondaryCta: 'View Necklaces',
    secondaryHref: '/jewellery/necklaces',
    mainImage: '/img/Complete_Bridal_Sets.jpeg',
    accentImage: '/img/HERITAGE.jpg',
    priceTag: 'Sets From ₹1,499',
    collectionLabel: 'Royal Bridal Box',
  },
];

export default function HeroCarousel() {
  const [currentHero, setCurrentHero] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHero((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [currentHero]);

  const slide = heroSlides[currentHero];
  const progressPercent = ((currentHero + 1) / heroSlides.length) * 100;

  const goPrev = () => setCurrentHero((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const goNext = () => setCurrentHero((prev) => (prev + 1) % heroSlides.length);

  return (
    <section className="relative w-full bg-brand-cream overflow-visible lg:min-h-[600px] border-b border-silver-border flex items-center">
      {/* Lightweight Radial Glow (Zero GPU blur filter cost) */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 12% 15%, rgba(11, 59, 46, 0.06) 0%, transparent 45%), radial-gradient(circle at 88% 85%, rgba(154, 165, 177, 0.12) 0%, transparent 45%)',
        }}
      />

      <div className="container mx-auto px-6 py-8 md:py-10 lg:py-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 relative">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={currentHero}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: SILK_EASE }}
                className="flex flex-col items-center lg:items-start text-center lg:text-left"
              >
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-warm-alabaster border border-silver-border text-brand-teal-dark text-xs font-semibold tracking-[0.08em] uppercase mb-4">
                  <Sparkles size={13} className="text-brand-rose-deep" />
                  {slide.badge}
                </span>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-semibold text-brand-dark leading-[1.12] tracking-tight mb-4">
                  {slide.headlineStart}{' '}
                  <span className="italic font-semibold text-brand-rose-deep">
                    {slide.headlineAccent}
                  </span>{' '}
                  <br className="hidden sm:block" />
                  {slide.headlineEnd}
                </h1>

                <p className="font-body text-sm sm:text-base text-gray-700 max-w-xl leading-relaxed mb-6">
                  {slide.subtitle}
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mb-6">
                  <Link
                    href={slide.primaryHref as any}
                    className="bg-brand-teal text-white px-7 py-3.5 rounded-full font-body text-xs sm:text-sm tracking-[0.08em] uppercase font-semibold hover:bg-brand-teal-dark transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-2.5"
                  >
                    {slide.primaryCta} <ArrowRight size={16} />
                  </Link>
                  <Link
                    href={slide.secondaryHref as any}
                    className="bg-transparent text-brand-dark border border-brand-dark px-6 py-3.5 rounded-full font-body text-xs sm:text-sm tracking-[0.08em] uppercase font-semibold hover:bg-brand-dark hover:text-white transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    {slide.secondaryCta}
                  </Link>
                </div>

                {/* Micro Trust Bar */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-4 border-t border-silver-border text-xs font-body text-gray-700">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    4.9/5 Customer Rating
                  </span>
                  <span className="flex items-center gap-1.5 font-medium">
                    <ShieldCheck size={15} className="text-brand-teal" />
                    Tarnish-Resistant &amp; Nickel-Free
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Creative Arched Showcase with Preloaded Crossfade */}
          <div className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[290px] sm:max-w-[340px] lg:max-w-[390px]">
              <div className="relative aspect-[4/4.2] w-full rounded-t-[12rem] rounded-b-3xl overflow-hidden border border-silver-border bg-warm-alabaster">
                {heroSlides.map((s, idx) => {
                  const isActive = idx === currentHero;
                  return (
                    <div
                      key={s.collectionLabel}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'opacity-100 scale-100 z-10'
                          : 'opacity-0 scale-[1.04] z-0 pointer-events-none'
                      }`}
                    >
                      <Image
                        src={s.mainImage}
                        alt={s.collectionLabel}
                        fill
                        priority={idx === 0}
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        className="object-cover object-center"
                      />
                    </div>
                  );
                })}
                <div className="absolute inset-0 z-20 bg-gradient-to-t from-brand-dark/55 via-transparent to-transparent pointer-events-none" />

                {/* Bottom Caption Inside Arch */}
                <div className="absolute bottom-5 left-6 right-6 z-30 flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.08em] text-silver-light font-semibold block">
                      Featured Look
                    </span>
                    <span className="font-heading text-xl sm:text-2xl font-semibold">
                      {slide.collectionLabel}
                    </span>
                  </div>
                  <span className="bg-warm-alabaster text-brand-dark text-xs font-semibold px-3.5 py-1.5 rounded-full border border-silver-border tabular-nums">
                    {slide.priceTag}
                  </span>
                </div>
              </div>

              {/* Floating Secondary Medallion */}
              <div className="hidden sm:block absolute -bottom-5 -left-8 z-30 w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden border border-silver-border bg-warm-alabaster">
                {heroSlides.map((s, idx) => {
                  const isActive = idx === currentHero;
                  return (
                    <div
                      key={`${s.collectionLabel}-accent`}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                      }`}
                    >
                      <Image
                        src={s.accentImage}
                        alt="Detail preview"
                        fill
                        priority={idx === 0}
                        sizes="180px"
                        className="object-cover"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Editorial Progress Line & Thin SVG Arrows */}
        <div className="flex items-center justify-between lg:justify-start gap-6 mt-6 md:mt-8">
          <div className="flex items-center gap-3">
            <button
              onClick={goPrev}
              aria-label="Previous slide"
              className="p-2 text-brand-dark hover:text-brand-teal transition-colors"
            >
              <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
                <path d="M6 1L1 6M1 6L6 11M1 6H19" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <span className="text-xs font-medium text-gray-600 tabular-nums">
              0{currentHero + 1} / 0{heroSlides.length}
            </span>
            <button
              onClick={goNext}
              aria-label="Next slide"
              className="p-2 text-brand-dark hover:text-brand-teal transition-colors"
            >
              <svg width="20" height="12" viewBox="0 0 20 12" fill="none" aria-hidden="true">
                <path d="M14 1L19 6M19 6L14 11M19 6H1" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="w-36 sm:w-48 h-[2px] bg-[#DCE0E2] overflow-hidden rounded-full">
            <motion.div
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: SILK_EASE }}
              className="h-full bg-brand-teal"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
