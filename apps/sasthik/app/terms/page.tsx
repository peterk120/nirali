import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms of service, pricing, and order policies for Niralisai Jewels.',
};

export default function TermsPage() {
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
            Terms of Service
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark mb-6 pb-5 border-b border-silver-border">
            Terms &amp; Conditions
          </h1>

          <div className="space-y-6 text-sm font-body text-gray-700 leading-relaxed">
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">1. Product Craftsmanship &amp; Pricing</h2>
              <p>
                All jewellery pieces are handcrafted and inspected prior to dispatch. All listed prices in INR (₹) are inclusive of applicable taxes. Minor artisanal variations in stone setting or polish are natural to hand-finished pieces.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">2. Orders &amp; Availability</h2>
              <p>
                Orders are confirmed upon successful payment authorization or Cash on Delivery confirmation. In the rare event a piece is unavailable after checkout, we will notify you immediately and issue a full refund.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">3. Governing Law</h2>
              <p>
                These terms are governed by the laws of India, with jurisdiction in Salem, Tamil Nadu. Contact us at{' '}
                <a href="mailto:niralisaijewels@gmail.com" className="text-brand-emerald font-semibold hover:underline">
                  niralisaijewels@gmail.com
                </a>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
