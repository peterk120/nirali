'use client';

import { motion, useReducedMotion } from 'framer-motion';

export default function Loading() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-[75vh] bg-warm-alabaster flex flex-col items-center justify-center px-6 py-20 relative overflow-hidden">
      {/* Subtle Silk Ambient Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(11, 59, 46, 0.06) 0%, rgba(154, 165, 177, 0.05) 35%, transparent 70%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Luxury Crest Loader */}
        <div className="relative w-20 h-20 flex items-center justify-center mb-6">
          <motion.div
            className="absolute inset-0 rounded-full border border-brand-silver/45"
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-1.5 rounded-full border-t-2 border-r border-brand-teal"
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className="w-11 h-11 rounded-full bg-brand-cream border border-silver-border flex items-center justify-center shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                stroke="#0B3B2E"
                strokeWidth="1.5"
                fill="rgba(11, 59, 46, 0.08)"
              />
            </svg>
          </div>
        </div>

        {/* Brand Wordmark */}
        <p className="font-heading text-2xl sm:text-3xl tracking-[0.22em] uppercase text-brand-dark font-semibold">
          Niralisai
        </p>
        <p className="mt-1.5 text-[11px] font-body uppercase tracking-[0.18em] text-brand-rose-deep">
          Curating Artisanal Jewellery
        </p>

        {/* Silk Progress Shimmer Bar */}
        <div className="mt-6 w-48 h-[2px] bg-silver-border/70 rounded-full overflow-hidden relative">
          <motion.div
            className="absolute inset-y-0 w-1/2 rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent, #0B3B2E, #9AA5B1, transparent)',
            }}
            animate={prefersReducedMotion ? undefined : { x: ['-100%', '200%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
