'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag, ArrowRight, Package, Calendar } from 'lucide-react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const orderTotal = searchParams.get('total');
  const [deliveryDate, setDeliveryDate] = useState('');

  useEffect(() => {
    // Generate an estimated delivery date 5-7 days from now
    const date = new Date();
    date.setDate(date.getDate() + 5);
    const start = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    date.setDate(date.getDate() + 2);
    const end = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    setDeliveryDate(`${start} - ${end}`);
  }, []);

  return (
    <div className="min-h-screen bg-warm-alabaster flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-2xl w-full">
        {/* Animated Checkmark */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="w-20 h-20 bg-brand-teal text-white rounded-full flex items-center justify-center mx-auto mb-8 border border-champagne-border"
        >
          <CheckCircle2 size={40} />
        </motion.div>

        {/* Heading */}
        <motion.h1 
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="font-heading text-4xl md:text-6xl font-semibold text-brand-dark mb-4"
        >
          Your Heirloom Is Reserved
        </motion.h1>

        <motion.p 
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="text-gray-600 font-body text-sm md:text-base mb-10 max-w-md mx-auto"
        >
          Your order <span className="font-semibold text-brand-dark tabular-nums">#{orderId || 'NR-CONFIRMED'}</span>
          {orderTotal ? (
            <>
              {' '}for <span className="font-semibold text-brand-dark tabular-nums">₹{Number(orderTotal).toLocaleString()}</span>
            </>
          ) : null}{' '}
          has been placed successfully. A confirmation email is on its way to you.
        </motion.p>

        {/* Order Details Card */}
        <motion.div 
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="bg-brand-cream p-8 rounded-2xl border border-champagne-border mb-10 text-left"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-teal-light rounded-full border border-champagne-border flex items-center justify-center text-brand-teal shrink-0">
                <Calendar size={18} />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-gray-600 font-semibold mb-1">Estimated Delivery</p>
                <p className="text-sm font-semibold text-brand-dark tabular-nums">{deliveryDate}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-rose-light rounded-full border border-champagne-border flex items-center justify-center text-brand-rose-deep shrink-0">
                <Package size={18} />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.08em] text-gray-600 font-semibold mb-1">Packaging &amp; Dispatch</p>
                <p className="text-sm font-semibold text-brand-dark">Signature Velvet Keepsake Box</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-champagne-border">
             <p className="text-sm text-gray-700 italic font-heading">
                &ldquo;Jewellery has the power to be the one little thing that makes you feel timeless.&rdquo; — Thank you for choosing Niralisai Jewels.
             </p>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div 
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link 
            href="/orders" 
            className="w-full sm:w-auto px-9 py-4 rounded-full bg-brand-teal text-white font-body text-xs tracking-[0.08em] uppercase font-semibold hover:bg-brand-teal-dark transition-colors flex items-center justify-center gap-2"
          >
            Track Order <ArrowRight size={14} />
          </Link>
          <Link 
            href="/jewellery" 
            className="w-full sm:w-auto px-9 py-4 rounded-full border border-brand-dark text-brand-dark font-body text-xs tracking-[0.08em] uppercase font-semibold hover:bg-brand-dark hover:text-white transition-colors flex items-center justify-center gap-2"
          >
            Continue Shopping <ShoppingBag size={14} />
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-warm-alabaster">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-teal"></div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
