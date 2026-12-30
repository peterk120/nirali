'use client';

import { motion } from 'framer-motion';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';

export default function Loading() {
  return (
    <div className="bg-warm-alabaster min-h-screen">
      {/* Hero Placeholder */}
      <div className="bg-brand-cream border-b border-silver-border">
        <div className="container mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="w-44 h-7 bg-[#DCE0E2]/70 rounded-full animate-pulse" />
            <div className="w-full max-w-md h-12 bg-[#DCE0E2]/70 rounded-xl animate-pulse" />
            <div className="w-3/4 h-5 bg-[#DCE0E2]/50 rounded-lg animate-pulse" />
            <div className="flex gap-4 pt-2">
              <div className="w-40 h-12 bg-brand-teal/20 rounded-full animate-pulse" />
              <div className="w-32 h-12 bg-[#DCE0E2]/60 rounded-full animate-pulse" />
            </div>
          </div>
          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-md aspect-[4/4.6] rounded-t-[14rem] rounded-b-3xl bg-[#DCE0E2]/50 relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid Placeholder */}
      <section className="py-20 bg-warm-alabaster">
        <div className="container mx-auto px-6">
          <div className="mb-10">
            <div className="w-64 h-8 bg-[#DCE0E2]/70 rounded-lg mb-2 animate-pulse" />
          </div>
          <ProductGridSkeleton count={4} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
        </div>
      </section>
    </div>
  );
}
