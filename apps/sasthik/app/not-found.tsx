'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[75vh] bg-warm-alabaster flex items-center justify-center px-6 py-20">
      <div className="max-w-xl w-full text-center bg-brand-cream border border-silver-border rounded-3xl p-10 md:p-14">
        <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-rose-deep mb-4">
          <Sparkles size={14} /> Private Archive · 404
        </span>

        <h1 className="font-heading text-4xl md:text-5xl font-semibold text-brand-dark leading-tight mb-4">
          This piece has moved to our <span className="italic text-brand-rose-deep">private archive</span>
        </h1>

        <p className="font-body text-sm md:text-base text-gray-600 leading-relaxed mb-8">
          The creation or page you are looking for is no longer on display. Explore our current handcrafted edits and most-loved heirlooms instead.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link
            href="/jewellery"
            className="bg-brand-teal text-white px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors inline-flex items-center justify-center gap-2"
          >
            Explore Bestsellers <ArrowRight size={15} />
          </Link>
          <Link
            href="/"
            className="border border-brand-dark text-brand-dark px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-dark hover:text-white transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
