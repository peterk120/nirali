'use client';

import { useEffect } from 'react';
import { useWishlistStore } from '@/lib/stores/wishlistStore';
import { useCartStore } from '@/lib/stores/cartStore';
import ProductCard from '@/components/ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ArrowRight, Sparkles, Share2, Copy } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function WishlistPage() {
  const { items: wishlistItems, fetchWishlist } = useWishlistStore();
  const { fetchCart } = useCartStore();

  useEffect(() => {
    fetchWishlist();
    fetchCart();
  }, [fetchWishlist, fetchCart]);

  const totalValue = wishlistItems.reduce((sum, item) => sum + (item.price || 0), 0);

  const buildLookbookSummary = () => {
    const lines = wishlistItems.map(
      (item, idx) => `${idx + 1}. ${item.name} — ₹${(item.price || 0).toLocaleString()}`
    );
    return `✨ *My Niralisai Wedding Lookbook*\n\n${lines.join('\n')}\n\n*Total Trousseau Value:* ₹${totalValue.toLocaleString()}\n\nView collection: ${typeof window !== 'undefined' ? window.location.origin : ''}/jewellery`;
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(buildLookbookSummary());
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopyLookbook = async () => {
    try {
      await navigator.clipboard.writeText(buildLookbookSummary());
      toast.success('Wedding Lookbook copied to clipboard');
    } catch {
      toast.error('Could not copy lookbook');
    }
  };

  return (
    <div className="bg-warm-alabaster min-h-screen flex flex-col">
      <main className="flex-grow pt-12 pb-24">
        <div className="container mx-auto px-6">
          {/* Header Section */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 border-b border-silver-border pb-10">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-brand-rose-deep text-xs font-semibold tracking-[0.08em] uppercase">
                <Sparkles size={14} /> Trousseau &amp; Bridal Wishlist Builder
              </div>
              <h1 className="font-heading text-4xl md:text-6xl font-semibold text-brand-dark leading-none">
                My Wedding <span className="italic text-brand-teal">Lookbook</span>
              </h1>
              <p className="font-body text-gray-600 max-w-lg text-sm leading-relaxed mt-1">
                Curate your trousseau pieces, compare total set pricing, and share your lookbook directly with family or your bridal stylist.
              </p>
            </div>

            {wishlistItems.length > 0 && (
              <div className="bg-brand-cream border border-silver-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="pr-4 sm:border-r border-silver-border">
                  <span className="text-[11px] uppercase tracking-[0.08em] text-gray-600 font-semibold block">
                    {wishlistItems.length} {wishlistItems.length === 1 ? 'Piece' : 'Pieces'} Curated
                  </span>
                  <span className="text-2xl font-semibold text-brand-dark tabular-nums">
                    ₹{totalValue.toLocaleString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    onClick={handleShareWhatsApp}
                    className="inline-flex items-center gap-2 bg-brand-teal text-white px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors"
                  >
                    <Share2 size={14} /> Share on WhatsApp
                  </button>
                  <button
                    onClick={handleCopyLookbook}
                    className="inline-flex items-center gap-2 border border-brand-dark text-brand-dark px-4 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-dark hover:text-white transition-colors"
                  >
                    <Copy size={14} /> Copy
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Grid Section */}
          <AnimatePresence mode="wait">
            {wishlistItems.length > 0 ? (
              <motion.div
                key="grid"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-10 md:gap-x-8 md:gap-y-14"
              >
                {wishlistItems.map((item) => (
                  <ProductCard
                    key={item.productId}
                    id={item.productId}
                    name={item.name}
                    price={item.price}
                    image={item.image}
                    category={item.category}
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-24 text-center"
              >
                <div className="w-20 h-20 bg-brand-cream border border-silver-border rounded-full flex items-center justify-center mb-6 text-brand-rose-deep">
                  <Heart size={32} />
                </div>
                <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-3">
                  Your Wedding Lookbook is empty
                </h2>
                <p className="font-body text-gray-600 max-w-sm mb-8 text-sm leading-relaxed">
                  Save chokers, jhumkas, and bridal sets here to build a shareable trousseau lookbook.
                </p>
                <Link
                  href="/jewellery"
                  className="bg-brand-teal text-white px-9 py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-teal-dark transition-colors flex items-center gap-2.5"
                >
                  Explore Collection <ArrowRight size={15} />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
