'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Truck, Gift, Sparkles } from 'lucide-react';
import { useCartStore } from '@/lib/stores/cartStore';

const FREE_SHIPPING_THRESHOLD = 499;
const SILK_EASE = [0.22, 1, 0.36, 1] as const;

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQuantity, removeItem, addItem } = useCartStore();
  const [addGiftNote, setAddGiftNote] = useState(false);
  const [giftNoteText, setGiftNoteText] = useState('');
  const [addGiftWrap, setAddGiftWrap] = useState(false);

  const hasNecklaceOrBridal = items.some((i) =>
    /choker|necklace|bridal|haar|set/i.test(`${i.name || ''} ${i.category || ''}`)
  );
  const hasMatchingPair = items.some((i) => i.productId === 'bundle-matching-chandbalis');
  const showSmartBundle = hasNecklaceOrBridal && !hasMatchingPair;

  const handleAddSmartBundle = () => {
    addItem({
      productId: 'bundle-matching-chandbalis',
      name: 'Matching Kundan Chandbalis (Set Pair)',
      price: 449,
      quantity: 1,
      image: '/logo/earing.jpg',
      rentalDays: 1,
      category: 'Earrings',
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const subtotal = items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: SILK_EASE }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-brand-dark/45 backdrop-blur-xs"
          />

          {/* Slide-Over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.6, ease: SILK_EASE }}
            aria-label="Shopping bag drawer"
            className="relative z-10 w-full max-w-md bg-warm-alabaster h-full flex flex-col border-l border-silver-border"
          >
            {/* Header */}
            <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-silver-border flex items-center justify-between bg-brand-cream">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} className="text-brand-teal" />
                <h2 className="font-heading text-2xl font-semibold text-brand-dark">
                  Your Bag ({items.reduce((acc, i) => acc + i.quantity, 0)})
                </h2>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Close bag drawer"
                className="w-9 h-9 rounded-full border border-silver-border bg-warm-alabaster flex items-center justify-center text-gray-700 hover:text-brand-dark hover:border-brand-dark transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Free Shipping Progress */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-teal-light border-b border-silver-border">
              <div className="flex items-center gap-2 text-xs font-medium text-brand-dark mb-2">
                <Truck size={15} className="text-brand-teal shrink-0" />
                {remaining === 0 ? (
                  <span>You have unlocked <strong>Free Pan-India Shipping</strong>!</span>
                ) : (
                  <span className="tabular-nums">
                    Add <strong>₹{remaining.toLocaleString()}</strong> more for Free Shipping
                  </span>
                )}
              </div>
              <div className="w-full h-1.5 bg-emerald-medium rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: SILK_EASE }}
                  className="h-full bg-brand-teal rounded-full"
                />
              </div>
            </div>

            {/* Cart Items */}
            <div className="flex-grow overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-3.5 sm:space-y-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-brand-cream border border-silver-border flex items-center justify-center text-brand-teal mb-4">
                    <ShoppingBag size={26} strokeWidth={1.5} />
                  </div>
                  <p className="font-heading text-2xl text-brand-dark mb-2">Your bag is empty</p>
                  <p className="text-xs text-gray-600 max-w-[240px] mb-6 leading-relaxed">
                    Discover handcrafted temple, kundan, and modern minimal pieces.
                  </p>
                  <Link
                    href="/jewellery"
                    onClick={closeDrawer}
                    className="bg-brand-teal text-white px-7 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors"
                  >
                    Explore Jewellery
                  </Link>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex gap-4 p-3.5 bg-white rounded-xl border border-silver-border"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-brand-cream border border-silver-border shrink-0">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name || 'Jewellery'}
                          width={80}
                          height={80}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                          Niralisai
                        </div>
                      )}
                    </div>

                    <div className="flex-grow flex flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.productId}` as any}
                          onClick={closeDrawer}
                          className="text-sm font-semibold text-brand-dark hover:text-brand-teal truncate"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="text-gray-400 hover:text-red-600 transition-colors shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-2 border border-silver-border rounded-lg px-2 py-1 bg-warm-alabaster">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            aria-label="Decrease quantity"
                            className="p-0.5 text-brand-dark disabled:opacity-30"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-xs font-semibold w-5 text-center tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            disabled={item.quantity >= 10}
                            aria-label="Increase quantity"
                            className="p-0.5 text-brand-dark disabled:opacity-30"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-brand-dark tabular-nums">
                          ₹{((item.price || 0) * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Smart Bundle / Complete the Set Suggestion */}
              {showSmartBundle && (
                <div className="p-4 rounded-xl bg-brand-cream border border-brand-silver/50 space-y-3">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] font-semibold text-brand-rose-deep">
                    <Sparkles size={13} /> Complete the Set · Save 10%
                  </div>
                  <div className="flex items-center gap-3">
                    <img
                      src="/logo/earing.jpg"
                      alt="Matching Kundan Chandbalis"
                      width={52}
                      height={52}
                      decoding="async"
                      className="w-13 h-13 rounded-lg object-cover border border-silver-border shrink-0"
                    />
                    <div className="min-w-0 flex-grow">
                      <p className="text-xs font-semibold text-brand-dark truncate">
                        Matching Kundan Chandbalis
                      </p>
                      <p className="text-xs text-gray-600 tabular-nums">
                        <strong className="text-brand-teal-dark">₹449</strong>{' '}
                        <span className="line-through text-gray-400">₹499</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleAddSmartBundle}
                      className="px-3.5 py-2 rounded-full bg-brand-teal text-white text-[11px] font-semibold uppercase tracking-[0.06em] hover:bg-brand-teal-dark transition-colors shrink-0"
                    >
                      Add Pair
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer with Gifting Personalization */}
            {items.length > 0 && (
              <div className="p-6 border-t border-silver-border bg-brand-cream space-y-4">
                <div className="space-y-2.5 pb-3 border-b border-silver-border">
                  <label className="flex items-center gap-2.5 cursor-pointer text-xs font-medium text-brand-dark">
                    <input
                      type="checkbox"
                      checked={addGiftNote}
                      onChange={(e) => setAddGiftNote(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-300 accent-brand-teal"
                    />
                    <Gift size={14} className="text-brand-rose-deep" />
                    <span>Add Complimentary Gift Note</span>
                  </label>

                  {addGiftNote && (
                    <div className="space-y-2 pt-1">
                      <textarea
                        rows={2}
                        maxLength={140}
                        placeholder="Write your personal message..."
                        value={giftNoteText}
                        onChange={(e) => setGiftNoteText(e.target.value)}
                        className="w-full rounded-lg border border-silver-border bg-warm-alabaster px-3 py-2 text-xs text-brand-dark focus:outline-none focus:border-brand-teal"
                      />
                      {giftNoteText.trim() && (
                        <div className="p-3 rounded-lg bg-warm-alabaster border border-silver-border text-center">
                          <span className="text-[10px] uppercase tracking-[0.08em] text-brand-rose-deep block mb-1">
                            Card Preview
                          </span>
                          <p className="font-heading italic text-base text-brand-dark leading-snug">
                            &ldquo;{giftNoteText}&rdquo;
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <label className="flex items-center justify-between cursor-pointer text-xs font-medium text-brand-dark">
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={addGiftWrap}
                        onChange={(e) => setAddGiftWrap(e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 accent-brand-teal"
                      />
                      <span>Signature Velvet Gift Wrap</span>
                    </span>
                    <span className="text-[11px] font-semibold text-brand-teal-dark">Complimentary</span>
                  </label>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.08em] text-gray-600 font-semibold">
                    Subtotal
                  </span>
                  <span className="text-xl font-semibold text-brand-dark tabular-nums">
                    ₹{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="py-3.5 rounded-full border border-brand-dark text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] text-center hover:bg-brand-dark hover:text-white transition-colors"
                  >
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="py-3.5 rounded-full bg-brand-teal text-white text-xs font-semibold uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 hover:bg-brand-teal-dark transition-colors"
                  >
                    Checkout <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
