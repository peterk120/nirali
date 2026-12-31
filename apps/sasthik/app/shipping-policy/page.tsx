import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Shipping Policy',
  description: 'Pan-India insured delivery timelines, dispatch, and velvet keepsake packaging.',
};

export default function ShippingPolicyPage() {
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
            Delivery &amp; Packaging
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark mb-6 pb-5 border-b border-silver-border">
            Shipping Policy
          </h1>

          <div className="space-y-6 text-sm font-body text-gray-700 leading-relaxed">
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">1. Dispatch &amp; Timelines</h2>
              <p>
                Orders are quality-checked and dispatched within 24–48 business hours in our signature velvet keepsake box. Standard Pan-India delivery takes 2–5 business days depending on your destination pincode.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">2. Complimentary Insured Shipping</h2>
              <p>
                Orders above ₹499 qualify for complimentary standard shipping across India. Express air courier options are available at checkout.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">3. Order Tracking</h2>
              <p>
                Once dispatched, you can track your AWB number live anytime on our{' '}
                <Link href="/track-order" className="text-brand-emerald font-semibold hover:underline">
                  Track Order
                </Link>{' '}
                page.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
