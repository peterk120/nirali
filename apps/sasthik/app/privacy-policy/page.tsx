import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Niralisai Jewels collects, uses, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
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
            Legal &amp; Privacy
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark mb-6 pb-5 border-b border-silver-border">
            Privacy Policy
          </h1>

          <div className="space-y-6 text-sm font-body text-gray-700 leading-relaxed">
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">1. Information We Collect</h2>
              <p>
                When you browse or place an order with Niralisai Jewels, we collect your name, email address, phone number, and shipping address solely to process orders, provide live courier tracking, and deliver customer support.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">2. Payment Security</h2>
              <p>
                Online payments are processed securely through Razorpay. Niralisai Jewels does not store your card numbers, CVV, or banking passwords on our servers.
              </p>
            </section>
            <section>
              <h2 className="font-heading text-xl font-semibold text-brand-dark mb-2">3. Data Protection &amp; Contact</h2>
              <p>
                We never sell or rent your personal information to third parties. For privacy inquiries or account deletion requests, write to{' '}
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
