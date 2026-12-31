'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import { useWishlistStore } from '@/lib/stores/wishlistStore';
import { useCartStore } from '@/lib/stores/cartStore';
import { useQuickViewStore } from '@/lib/stores/quickViewStore';
import { toast } from 'react-hot-toast';

interface ProductCardProps {
  id?: string;
  _id?: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating?: number;
  averageRating?: number;
  reviewCount?: number;
  totalReviews?: number;
  isNew?: boolean;
  material?: string;
  category?: string;
  description?: string;
  stock?: number;
  style?: string;
  image?: string;
  images?: string[];
  slug?: string;
  attributes?: {
    weight?: number | string;
    size?: string;
  };
}

export default function ProductCard({
  id, _id, name, price, originalPrice, rating = 4.5, averageRating, reviewCount = 0, totalReviews, isNew, material, category, description, stock, style, image, images, slug, attributes
}: ProductCardProps) {
  const effectiveRating = averageRating ?? rating;
  const effectiveReviewCount = totalReviews ?? reviewCount;
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [heartPulse, setHeartPulse] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);
  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { addItem: addToCart, openDrawer } = useCartStore();
  const { openQuickView } = useQuickViewStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const productId = id || _id || '';
  const isWishlisted = mounted && wishlistItems.some(item => item.productId === productId);
  const discount = originalPrice && originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const isOutOfStock = stock !== undefined && stock <= 0;

  const secondaryImage = images && images.length > 1 ? images[1] : undefined;

  const scaleContext = attributes?.weight || attributes?.size
    ? `${attributes?.size ? `Size: ${attributes.size}` : ''}${attributes?.size && attributes?.weight ? ' · ' : ''}${attributes?.weight ? `Weight: ${attributes.weight}g` : ''}`
    : 'Lightweight · Skin-Safe Finish';

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPulse(true);
    setTimeout(() => setHeartPulse(false), 500);
    if (isWishlisted) {
      removeFromWishlist(productId);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist({
        id: `wish-${productId}`,
        productId,
        name,
        price,
        image: image || '',
        category: category || material || 'Jewellery',
      });
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) {
      toast.error('Currently in crafting — check back soon');
      return;
    }
    setBagPulse(true);
    setTimeout(() => setBagPulse(false), 500);
    await addToCart({
      productId,
      name,
      price,
      quantity: 1,
      image: image || '',
      rentalDays: 1,
    });
    openDrawer();
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView({
      id: productId,
      _id: productId,
      name,
      price,
      originalPrice,
      rating,
      reviewCount,
      isNew,
      material,
      category,
      description,
      stock,
      style,
      image,
      slug,
    });
  };

  return (
    <div
      className="group relative bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden hover:border-brand-silver transition-colors duration-500 flex flex-col"
      onMouseEnter={() => {
        setIsHovered(true);
        if (slug || productId) {
          router.prefetch(`/product/${slug || productId}` as any);
        }
      }}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Area (Compact Zero-CLS aspect) */}
      <div className="aspect-square md:aspect-[4/4.5] relative overflow-hidden bg-brand-cream border-b border-silver-border">
        {/* Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1 z-10">
          {isNew && (
            <span className="bg-brand-rose-deep text-white text-[10px] sm:text-[11px] uppercase tracking-[0.08em] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded font-semibold">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="bg-brand-teal text-white text-[10px] sm:text-[11px] uppercase tracking-[0.08em] px-2 sm:px-2.5 py-0.5 sm:py-1 rounded font-semibold tabular-nums">
              {discount}% OFF
            </span>
          )}
        </div>

        {/* Action Icons Area */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1.5 sm:gap-2 z-20">
          <button
            onClick={handleWishlist}
            aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
            className={`relative w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-silver-border flex items-center justify-center transition-colors duration-300 ${
              isWishlisted
                ? 'bg-brand-rose-deep text-white border-brand-rose-deep'
                : 'bg-warm-alabaster/95 text-gray-700 hover:text-brand-rose-deep'
            }`}
          >
            {heartPulse && (
              <span className="absolute inset-0 rounded-full ring-2 ring-brand-silver animate-ping pointer-events-none" />
            )}
            <Heart size={16} className={isWishlisted ? 'fill-white' : ''} />
          </button>

          <button
            onClick={handleQuickView}
            aria-label={`Quick view ${name}`}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-silver-border bg-warm-alabaster/95 text-gray-700 hover:text-brand-teal flex items-center justify-center transition-colors duration-300 md:hidden"
          >
            <Eye size={16} />
          </button>
        </div>

        {/* Slide-Up Quick Actions Bar (Desktop) */}
        <div
          className={`hidden md:grid grid-cols-2 gap-2 absolute inset-x-3 bottom-3 z-30 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 pointer-events-none'
          }`}
        >
          <button
            onClick={handleQuickView}
            className="bg-warm-alabaster/95 backdrop-blur-sm border border-silver-border text-brand-dark py-2.5 rounded-lg font-body text-[11px] font-semibold tracking-[0.08em] uppercase flex items-center justify-center gap-1.5 hover:border-brand-dark transition-colors"
          >
            <Eye size={14} /> Quick View
          </button>
          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`relative bg-brand-teal text-white py-2.5 rounded-lg font-body text-[11px] font-semibold tracking-[0.08em] uppercase flex items-center justify-center gap-1.5 hover:bg-brand-teal-dark transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed ${
              bagPulse ? 'ring-2 ring-brand-silver' : ''
            }`}
          >
            <ShoppingBag size={14} /> {isOutOfStock ? 'In Crafting' : 'Add to Bag'}
          </button>
        </div>

        {/* Main & Second-Angle Crossfade Image */}
        <Link href={`/product/${slug || productId}` as any} className="block w-full h-full relative">
          <div
            className={`w-full h-full relative transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHovered ? 'scale-[1.04]' : 'scale-100'
            }`}
          >
            {image ? (
              <Image
                src={image}
                alt={name}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                className="object-cover"
                priority={isNew}
              />
            ) : (
              <div className="w-full h-full bg-brand-cream flex items-center justify-center">
                <span className="font-heading text-2xl text-brand-teal/40 italic">Niralisai</span>
              </div>
            )}

            {secondaryImage && (
              <Image
                src={secondaryImage}
                alt={`${name} alternate angle`}
                fill
                sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                className={`object-cover transition-opacity duration-400 ${
                  isHovered ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </Link>
      </div>

      {/* Info Area */}
      <div className="p-2.5 sm:p-3.5 md:p-4 flex flex-col gap-1 flex-grow text-left">
        {/* Chips & Stock */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex gap-1.5 flex-wrap">
            {(category || material) && (
              <span className="px-2 py-0.5 bg-teal-light text-brand-teal-dark text-[11px] font-semibold tracking-[0.08em] uppercase rounded">
                {category || material}
              </span>
            )}
            {style && (
              <span className="px-2 py-0.5 bg-rose-light text-brand-rose-deep text-[11px] font-semibold tracking-[0.08em] uppercase rounded">
                {style}
              </span>
            )}
          </div>

          {stock !== undefined && (
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                isOutOfStock ? 'bg-amber-50 text-amber-800' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isOutOfStock ? 'In Crafting' : 'In Stock'}
            </span>
          )}
        </div>

        <Link href={`/product/${slug || productId}` as any} className="block mt-1">
          <h3 className="font-body text-sm md:text-[15px] text-brand-dark font-semibold line-clamp-1 group-hover:text-brand-teal transition-colors">
            {name}
          </h3>
        </Link>

        {/* Subtle Scale & Styling Context */}
        <p className="text-[11px] text-gray-500 font-medium tracking-wide truncate">
          {scaleContext}
        </p>

        {description && (
          <p className="hidden sm:line-clamp-1 text-xs text-gray-600 font-body leading-relaxed mt-0.5">
            {description}
          </p>
        )}

        <div className="flex items-center gap-1.5 mt-1">
          <div className="flex text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                size={12}
                className={i < Math.round(effectiveRating || 4.5) ? 'fill-amber-400 text-amber-400' : 'text-gray-200 fill-gray-200'}
              />
            ))}
          </div>
          <span className="text-xs text-gray-600 font-body tabular-nums">({effectiveReviewCount})</span>
        </div>

        <div className="flex items-baseline justify-between mt-auto pt-1.5 sm:pt-2 tabular-nums">
          <div className="flex items-baseline gap-1.5 sm:gap-2">
            <span className="text-base sm:text-lg font-semibold text-brand-dark">₹{price.toLocaleString()}</span>
            {originalPrice && originalPrice > price && (
              <span className="text-[11px] sm:text-xs text-gray-500 line-through">₹{originalPrice.toLocaleString()}</span>
            )}
          </div>

          {stock !== undefined && stock > 0 && stock <= 5 && (
            <span className="text-xs text-brand-rose-deep font-semibold">
              Only {stock} left
            </span>
          )}
        </div>

        {/* Mobile / Fallback Add to Bag button */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-2.5 w-full py-2.5 sm:py-3 rounded-xl font-body text-[11px] sm:text-xs tracking-[0.08em] uppercase font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-colors md:hidden ${
            isOutOfStock
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
              : 'bg-brand-teal text-white hover:bg-brand-teal-dark'
          }`}
        >
          <ShoppingBag size={14} /> {isOutOfStock ? 'Sold Out' : 'Add to Bag'}
        </button>
      </div>
    </div>
  );
}
