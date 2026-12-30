'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function VipDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('open-vip-drawer', handleOpen);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('open-vip-drawer', handleOpen);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/subscribers/subscribe`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        }
      );
      const data = await response.json();
      if (data.success) {
        toast.success('Welcome to the Niralisai Inner Circle');
        setEmail('');
        setIsOpen(false);
      } else {
        toast.error(data.message || 'Could not complete registration');
      }
    } catch {
      toast.error('Please try again in a moment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[125] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-brand-dark/45"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Join the Inner Circle"
            className="relative z-10 w-full max-w-md bg-brand-cream h-full flex flex-col justify-between p-8 border-l border-silver-border"
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-silver-border">
                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-rose-deep">
                  <Sparkles size={14} /> Private Preview Access
                </span>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Inner Circle drawer"
                  className="w-9 h-9 rounded-full border border-silver-border bg-warm-alabaster flex items-center justify-center text-gray-700 hover:text-brand-dark"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="mt-10 space-y-4">
                <h2 className="font-heading text-4xl font-semibold text-brand-dark leading-tight">
                  Join the <span className="italic text-brand-rose-deep">Inner Circle</span>
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Receive quiet early invitations to limited bridal editions, private festive trunk shows, and bespoke styling notes — never spam.
                </p>
              </div>

              <form onSubmit={handleJoin} className="mt-8 space-y-4">
                <div>
                  <label htmlFor="vip-email" className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-dark block mb-2">
                    Email Address
                  </label>
                  <input
                    id="vip-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-silver-border bg-warm-alabaster px-4 py-3.5 text-sm text-brand-dark focus:outline-none focus:border-brand-teal"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-brand-teal text-white py-4 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting ? 'Confirming...' : 'Request First Access'} <ArrowRight size={15} />
                </button>
              </form>
            </div>

            <p className="text-[11px] text-gray-500 border-t border-silver-border pt-5">
              Complimentary Insured Delivery above ₹1,299 · 1-Micron Micro-Gold Craftsmanship.
            </p>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
