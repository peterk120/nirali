import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Refund & Return Policy',
  description: '7-day easy return, exchange, and refund guidelines for Niralisai Jewels.',
};

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen bg-warm-alabaster py-12 md:py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-8"
        >
          <ArrowLeft size={15} /> Back to Collection
        </Link>

        <div className="bg-brand-cream border border-silver-border rounded-2xl p-7 sm:p-10 md:p-12">
          <span className="text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-semibold block mb-2">
            Returns &amp; Exchanges
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark mb-6 pb-5 border-b border-silver-border">
            Refund &amp; Return Policy
          </h1>

          <div className="space-y-6 text-sm font-body text-gray-700 leading-relaxed">
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">1. 7-Day Return Window</h2>
              <p>
                Unused pieces in their original velvet keepsake box with intact tags may be returned or exchanged within 7 days of delivery.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">2. Damaged or Incorrect Items</h2>
              <p>
                If your piece arrives damaged in transit, please share a short unboxing video within 48 hours of delivery via WhatsApp (+91 93426 61671) or email so we can arrange an immediate replacement or full refund.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">3. Refund Processing</h2>
              <p>
                Approved refunds are credited back to your original payment method within 5–7 business days after quality inspection.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
