'use client';

import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Star, Heart, ArrowRight } from 'lucide-react';
import { useQuickViewStore } from '@/lib/stores/quickViewStore';
import { useCartStore } from '@/lib/stores/cartStore';
import { useWishlistStore } from '@/lib/stores/wishlistStore';
import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function QuickViewModal() {
  const { isOpen, product, closeQuickView, openQuickView } = useQuickViewStore();
  const { addItem: addToCart } = useCartStore();
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();

  if (!product) return null;

  const isWishlisted = wishlistItems.some(item => item.productId === (product.id || product._id));
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error('Product is out of stock');
      return;
    }
    addToCart({
      productId: product.id || product._id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image || '',
      rentalDays: 1
    });
    toast.success(`${product.name} added to cart!`);
    closeQuickView();
  };

  const handleWishlist = () => {
    const id = product.id || product._id;
    if (isWishlisted) {
      removeFromWishlist(id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist({
        id: `wish-${id}`,
        productId: id,
        name: product.name,
        price: product.price,
        image: product.image || '',
        category: product.category || 'Jewellery'
      });
      toast.success('Added to wishlist');
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && closeQuickView()}>
      <AnimatePresence>
        {isOpen && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
              />
            </Dialog.Overlay>
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-6 pointer-events-none">
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="bg-warm-alabaster w-full max-w-5xl rounded-2xl overflow-hidden border border-silver-border relative flex flex-col md:flex-row max-h-[90vh] pointer-events-auto"
                >
                  <Dialog.Title className="sr-only">Quick View: {product.name}</Dialog.Title>
                  <Dialog.Description className="sr-only">
                    {product.description || `Quick view for ${product.name}`}
                  </Dialog.Description>

                  <Dialog.Close className="absolute top-5 right-5 z-50 p-2 rounded-full bg-warm-alabaster/95 border border-silver-border text-gray-700 hover:text-brand-teal transition-colors">
                    <X size={18} />
                  </Dialog.Close>

                  {/* Left: Interactive Image Area */}
                  <div className="w-full md:w-1/2 bg-brand-cream relative group h-[300px] md:h-auto overflow-hidden">
                     {product.image ? (
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                        />
                     ) : (
                        <div className="w-full h-full flex items-center justify-center font-heading text-6xl text-brand-teal/10 italic rotate-12">Sparkle</div>
                     )}
                     <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Right: Content Area */}
                  <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        {product.isNew && (
                          <span className="bg-brand-rose-deep text-white text-[11px] uppercase tracking-[0.08em] px-2.5 py-1 rounded font-semibold">New Arrival</span>
                        )}
                        <span className="text-xs tracking-[0.08em] text-brand-rose-deep uppercase font-semibold">{product.category || product.material || 'Jewellery'}</span>
                      </div>
                      <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark leading-tight">{product.name}</h2>
                      
                      <div className="flex items-center gap-3 mt-1">
                        <div className="flex text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} size={14} className={i < Math.floor(product.rating || 4.5) ? "fill-amber-400" : "text-gray-200"} />
                          ))}
                        </div>
                        <span className="text-xs text-gray-600 font-body tabular-nums">({product.reviewCount || 12} Client Stories)</span>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-3 tabular-nums">
                      <span className="text-3xl font-semibold text-brand-dark">₹{product.price.toLocaleString()}</span>
                      {product.originalPrice && product.originalPrice > product.price && (
                        <span className="text-base text-gray-500 line-through font-body">₹{product.originalPrice.toLocaleString()}</span>
                      )}
                    </div>

                    <p className="font-body text-gray-600 text-sm leading-relaxed">
                      {product.description || "A masterpiece of craftsmanship, this piece captures the timeless elegance of luxury Indian jewellery."}
                    </p>

                    <div className="grid grid-cols-2 gap-4 py-4 border-y border-silver-border">
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] uppercase tracking-[0.08em] text-brand-rose-deep font-semibold">Material</span>
                        <span className="text-xs font-body text-brand-dark font-medium">{product.material || product.attributes?.metalType || 'Micro-Gold Brass'}</span>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="text-[11px] uppercase tracking-[0.08em] text-brand-rose-deep font-semibold">Collection</span>
                        <span className="text-xs font-body text-brand-dark font-medium">{product.style || product.brand || 'Heritage'}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-4 mt-auto">
                      <div className="flex gap-3">
                        <button 
                          onClick={handleAddToCart}
                          disabled={isOutOfStock}
                          className={cn(
                            "flex-grow py-4 rounded-full font-body text-xs tracking-[0.08em] uppercase font-semibold flex items-center justify-center gap-2.5 transition-colors",
                            isOutOfStock 
                              ? "bg-gray-100 text-gray-500 cursor-not-allowed" 
                              : "bg-brand-teal text-white hover:bg-brand-teal-dark"
                          )}
                        >
                          <ShoppingBag size={16} /> {isOutOfStock ? 'In Crafting' : 'Acquire Piece'}
                        </button>
                        <button 
                          onClick={handleWishlist}
                          aria-label="Toggle wishlist"
                          className={cn(
                            "w-13 h-13 px-4 rounded-full flex items-center justify-center border transition-colors",
                            isWishlisted 
                              ? "bg-brand-emerald border-brand-emerald text-white" 
                              : "bg-warm-alabaster border-silver-border text-gray-700 hover:text-brand-emerald hover:border-brand-emerald"
                          )}
                        >
                          <Heart size={18} className={isWishlisted ? "fill-white" : ""} />
                        </button>
                      </div>
                      
                      <Link 
                        href={`/product/${product.slug || (product.id || product._id)}` as any}
                        onClick={closeQuickView}
                        className="text-center font-body text-xs tracking-[0.08em] uppercase font-semibold text-brand-teal-dark hover:text-brand-rose-deep transition-colors py-2 flex items-center justify-center gap-2 group"
                      >
                        View Full Details <ArrowRight size={13} className="transition-transform group-hover:translate-x-1.5" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
