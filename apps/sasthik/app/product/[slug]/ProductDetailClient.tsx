'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Heart, ShoppingBag, Star, Share2,
  ChevronRight, ChevronLeft, MapPin, ShieldCheck, CheckCircle2,
  RotateCcw, Truck, ArrowRight, ZoomIn, Sparkles, Ruler, MessageCircle, RotateCw, X
} from 'lucide-react';
import { useWishlistStore } from '@/lib/stores/wishlistStore';
import { useCartStore } from '@/lib/stores/cartStore';
import ProductCard from '@/components/ProductCard';
import ProductDetailSkeleton from '@/components/ProductDetailSkeleton';
import { getProductBySlug, getReviews } from '@/lib/api';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '@/lib/stores/authStore';
import { useRouter } from 'next/navigation';

const styledWithPieces = [
  {
    id: 'styled-earrings',
    name: 'Matching Kundan Chandbalis',
    price: 499,
    originalPrice: 899,
    rating: 4.8,
    reviewCount: 24,
    material: 'Kundan',
    style: 'Traditional',
    image: '/logo/earing.jpg',
  },
  {
    id: 'styled-tikka',
    name: 'Pearl Drop Maang Tikka',
    price: 349,
    originalPrice: 599,
    rating: 4.9,
    reviewCount: 18,
    material: 'Pearl',
    style: 'Bridal',
    image: '/img/HERITAGE.jpg',
  },
];

const outfitSwatches = [
  { name: 'Ivory Silk', hex: '#F3F2EE', kind: 'Fabric' },
  { name: 'Emerald Green', hex: '#0B3D2E', kind: 'Fabric' },
  { name: 'Crimson Maroon', hex: '#6B1324', kind: 'Fabric' },
  { name: 'Warm Wheatish', hex: '#D8A882', kind: 'Skin Tone' },
  { name: 'Deep Tone', hex: '#7B4B36', kind: 'Skin Tone' },
];

export default function ProductDetailClient({
  slug,
  initialProduct = null,
}: {
  slug: string;
  initialProduct?: any;
}) {
  const [product, setProduct] = useState<any>(initialProduct);
  const [loading, setLoading] = useState(!initialProduct);
  const [activeTab, setActiveTab] = useState('details');
  const [selectedImage, setSelectedImage] = useState<string>(
    initialProduct?.image || initialProduct?.images?.[0] || ''
  );
  const [selectedSwatch, setSelectedSwatch] = useState(outfitSwatches[0]);
  const [engravingText, setEngravingText] = useState('');
  const [viewMode, setViewMode] = useState<'zoom' | '360'>('zoom');
  const [isZooming, setIsZooming] = useState(false);
  const [showSilhouette, setShowSilhouette] = useState(false);
  const [dragAngle, setDragAngle] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const dragBaseAngle = useRef(0);
  const lastTapRef = useRef(0);
  const [showMobileBar, setShowMobileBar] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState<string | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);

  const { items: wishlistItems, addItem: addToWishlist, removeItem: removeFromWishlist } = useWishlistStore();
  const { addItem: addToCart, openDrawer } = useCartStore();
  const { isLoggedIn } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (initialProduct) return;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await getProductBySlug(slug);
        if (response.success && response.data) {
          setProduct(response.data);
          const firstImg = (response.data as any).image || response.data.images?.[0] || '';
          setSelectedImage(firstImg);
        }
      } catch (error) {
        console.error('Failed to fetch product', error);
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug, initialProduct]);

  useEffect(() => {
    const productId = product?._id || product?.id;
    if (!productId) return;
    getReviews(String(productId), 'jewellery')
      .then((res) => {
        if (res.success && res.data) {
          const list = Array.isArray((res.data as any).data)
            ? (res.data as any).data
            : Array.isArray(res.data)
            ? res.data
            : [];
          setReviews(list);
        }
      })
      .catch(() => {});
  }, [product?._id, product?.id]);

  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowMobileBar(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [product]);

  if (loading) return <ProductDetailSkeleton />;
  if (!product) {
    return (
      <div className="min-h-screen bg-warm-alabaster flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-heading text-3xl text-brand-dark">Product not found</p>
        <Link href="/jewellery" className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-teal underline">
          Return to Collection
        </Link>
      </div>
    );
  }

  const id = product.id || product._id;
  const name = product.name;
  const price = product.price;
  const originalPrice = product.originalPrice || Math.round(price * 1.45);
  const isWishlisted = wishlistItems.some((item) => item.productId === id);
  const galleryImages: string[] = product.images?.length ? product.images : [product.image].filter(Boolean);
  const displayImage = selectedImage || galleryImages[0] || '/img/HERITAGE.jpg';

  const dropLength = product.attributes?.size || '5.5 cm';
  const pieceWeight = product.attributes?.weight ? `${product.attributes.weight}g` : '12g (Featherlight)';

  const stylistMessage = encodeURIComponent(
    `Hi Niralisai Stylist, I would like styling advice for "${name}" (₹${price.toLocaleString()}).`
  );
  const stylistWhatsappUrl = `https://wa.me/919342661671?text=${stylistMessage}`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isWishlisted) {
      removeFromWishlist(id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist({
        id: `wish-${id}`,
        productId: id,
        name,
        price,
        image: displayImage,
        category: product.category || 'Jewellery',
      });
      toast.success('Added to wishlist');
    }
  };

  const handleAddToCart = async () => {
    await addToCart({
      productId: id,
      name,
      price,
      quantity: 1,
      image: displayImage,
      rentalDays: 1,
    });
    openDrawer();
  };

  const handleAddCompleteSet = async () => {
    await addToCart({
      productId: id,
      name,
      price,
      quantity: 1,
      image: displayImage,
      rentalDays: 1,
    });
    for (const piece of styledWithPieces) {
      await addToCart({
        productId: piece.id,
        name: piece.name,
        price: piece.price,
        quantity: 1,
        image: piece.image,
        rentalDays: 1,
      });
    }
    toast.success('Complete 3-piece look added to bag!');
    openDrawer();
  };

  const handleBuyNow = async () => {
    await addToCart({
      productId: id,
      name,
      price,
      quantity: 1,
      image: displayImage,
      rentalDays: 1,
    });
    if (isLoggedIn) {
      router.push('/checkout');
    } else {
      toast.success('Added to bag! Redirecting to login to complete checkout.', { duration: 3000 });
      router.push('/login?redirectTo=/checkout');
    }
  };

  const checkPincode = () => {
    if (pincode.length === 6) setPincodeStatus('Estimated delivery: 2–4 business days across India');
    else setPincodeStatus('Please enter a valid 6-digit pincode');
  };

  const setTotal = price + styledWithPieces.reduce((sum, p) => sum + p.price, 0);

  return (
    <div className="bg-warm-alabaster min-h-screen pb-24">
      {/* Breadcrumbs */}
      <div className="bg-brand-cream border-b border-silver-border py-4">
        <div className="container mx-auto px-6 text-xs font-body text-gray-600 tracking-[0.08em] uppercase flex items-center gap-2">
          <Link href="/" className="hover:text-brand-teal">Home</Link>
          <ChevronRight size={12} />
          <Link href="/jewellery" className="hover:text-brand-teal">Jewellery</Link>
          <ChevronRight size={12} />
          <span className="text-brand-teal-dark font-semibold truncate">{name}</span>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10 md:py-14">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          {/* Left: High-Res Loupe / Macro Zoom Gallery */}
          <div className="w-full lg:w-[56%] flex flex-col md:flex-row gap-4">
            <div className="order-2 md:order-1 flex md:flex-col gap-3 md:w-20 overflow-x-auto">
              {galleryImages.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  aria-label={`View angle ${i + 1}`}
                  className={`aspect-[4/5] w-16 md:w-20 bg-brand-cream rounded-xl border overflow-hidden shrink-0 transition-colors ${
                    displayImage === img ? 'border-brand-teal' : 'border-silver-border hover:border-brand-rose-gold'
                  }`}
                >
                  <img src={img} alt={`${name} ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <div className="order-1 md:order-2 flex-grow flex flex-col gap-3">
              <div
                className={`aspect-[4/5] rounded-2xl border border-silver-border relative overflow-hidden transition-colors duration-500 p-4 sm:p-6 select-none ${
                  viewMode === '360'
                    ? 'cursor-grab active:cursor-grabbing touch-none'
                    : isZooming
                    ? 'cursor-zoom-out touch-none'
                    : 'cursor-zoom-in'
                }`}
                style={{ backgroundColor: selectedSwatch.hex }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') {
                    setIsDragging(false);
                  }
                }}
                onPointerDown={(e) => {
                  if (viewMode === '360') {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setIsDragging(true);
                    dragStartX.current = e.clientX;
                    dragBaseAngle.current = dragAngle;
                  } else if (e.pointerType !== 'mouse') {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });

                    const now = Date.now();
                    if (now - lastTapRef.current < 320) {
                      setIsZooming((prev) => !prev);
                      lastTapRef.current = 0;
                    } else {
                      lastTapRef.current = now;
                    }
                  }
                }}
                onPointerMove={(e) => {
                  if (viewMode === '360' && isDragging) {
                    const delta = e.clientX - dragStartX.current;
                    setDragAngle(Math.max(-25, Math.min(25, dragBaseAngle.current + delta * 0.25)));
                  } else if (viewMode === 'zoom' && isZooming) {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const x = ((e.clientX - rect.left) / rect.width) * 100;
                    const y = ((e.clientY - rect.top) / rect.height) * 100;
                    setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
                  }
                }}
                onPointerUp={(e) => {
                  if (viewMode === '360') {
                    setIsDragging(false);
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }
                }}
                onPointerCancel={() => setIsDragging(false)}
                onDoubleClick={(e) => {
                  if (viewMode !== 'zoom') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomPos({ x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) });
                  setIsZooming((prev) => !prev);
                }}
              >
                <div
                  className="relative w-full h-full rounded-xl overflow-hidden shadow-sm transition-transform duration-300 ease-out"
                  style={{
                    transform: viewMode === '360' && (isDragging || dragAngle !== 0)
                      ? `perspective(1000px) rotateY(${dragAngle}deg)`
                      : undefined,
                  }}
                >
                  <Image
                    src={displayImage}
                    alt={name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={`object-cover ${isZooming && viewMode === 'zoom' ? 'transition-transform duration-150 ease-out' : 'transition-transform duration-300 ease-out'}`}
                    style={{
                      transform: viewMode === 'zoom' && isZooming ? 'scale(2.2)' : 'scale(1)',
                      transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                    }}
                  />

                  {/* Dynamic Light Shimmer Overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                    style={{
                      opacity: viewMode === '360' && Math.abs(dragAngle) > 2 ? 0.65 : 0,
                      background: `linear-gradient(${115 + dragAngle * 2}deg, transparent 30%, rgba(255,255,255,0.38) 50%, transparent 70%)`,
                    }}
                  />

                  {/* Virtual Model Silhouette & Scale Overlay */}
                  {showSilhouette && (
                    <div className="absolute inset-0 bg-brand-dark/35 backdrop-blur-[1px] flex flex-col items-center justify-center p-6 pointer-events-none z-20">
                      <svg width="160" height="190" viewBox="0 0 160 190" fill="none" aria-hidden="true">
                        <path d="M80 18C52 18 32 40 32 70C32 95 45 112 56 128C63 138 66 150 66 168M80 18C108 18 128 40 128 70C128 95 115 112 104 128C97 138 94 150 94 168" stroke="#FAF9F6" strokeWidth="1.5" strokeDasharray="4 4" />
                        <line x1="136" y1="54" x2="136" y2="124" stroke="#9AA5B1" strokeWidth="2" />
                        <line x1="131" y1="54" x2="141" y2="54" stroke="#9AA5B1" strokeWidth="2" />
                        <line x1="131" y1="124" x2="141" y2="124" stroke="#9AA5B1" strokeWidth="2" />
                      </svg>
                      <span className="mt-2 bg-warm-alabaster text-brand-dark text-xs font-semibold px-3.5 py-1 rounded-full border border-silver-border tabular-nums">
                        Proportion: {dropLength} · {pieceWeight}
                      </span>
                    </div>
                  )}
                </div>

                {/* Amazon-Style Prev / Next Image Arrows */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous product image"
                      onClick={(e) => {
                        e.stopPropagation();
                        const idx = galleryImages.indexOf(displayImage);
                        const prevIdx = (idx - 1 + galleryImages.length) % galleryImages.length;
                        setSelectedImage(galleryImages[prevIdx]);
                        setIsZooming(false);
                        setDragAngle(0);
                      }}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-warm-alabaster/90 border border-silver-border flex items-center justify-center text-brand-dark hover:border-brand-teal hover:text-brand-teal transition-colors z-20 shadow-sm"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      aria-label="Next product image"
                      onClick={(e) => {
                        e.stopPropagation();
                        const idx = galleryImages.indexOf(displayImage);
                        const nextIdx = (idx + 1) % galleryImages.length;
                        setSelectedImage(galleryImages[nextIdx]);
                        setIsZooming(false);
                        setDragAngle(0);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-warm-alabaster/90 border border-silver-border flex items-center justify-center text-brand-dark hover:border-brand-teal hover:text-brand-teal transition-colors z-20 shadow-sm"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </>
                )}

                {/* Top Left Mode Toggle & Silhouette Control */}
                <div className="absolute top-6 left-6 flex flex-wrap items-center gap-2 z-20">
                  <div
                    className="inline-flex rounded-full bg-warm-alabaster/95 border border-silver-border p-0.5 shadow-sm"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('zoom');
                        setDragAngle(0);
                        setIsDragging(false);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                        viewMode === 'zoom'
                          ? 'bg-brand-teal text-white'
                          : 'text-brand-dark hover:text-brand-teal'
                      }`}
                    >
                      <ZoomIn size={12} /> Zoom
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewMode('360');
                        setIsZooming(false);
                      }}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                        viewMode === '360'
                          ? 'bg-brand-teal text-white'
                          : 'text-brand-dark hover:text-brand-teal'
                      }`}
                    >
                      <RotateCw size={12} /> 360° View
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowSilhouette((prev) => !prev);
                    }}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-colors flex items-center gap-1.5 ${
                      showSilhouette
                        ? 'bg-brand-teal text-white border-brand-teal'
                        : 'bg-warm-alabaster/95 text-brand-dark border-silver-border hover:border-brand-teal'
                    }`}
                  >
                    <Ruler size={12} /> {showSilhouette ? 'Hide Scale' : 'Scale'}
                  </button>
                </div>

                {/* Top Right Share + Reset / Close Zoom */}
                <div className="absolute top-6 right-6 flex items-center gap-2 z-20">
                  {viewMode === 'zoom' && isZooming && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsZooming(false);
                      }}
                      className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-brand-dark text-warm-alabaster flex items-center gap-1 shadow-sm"
                    >
                      <X size={12} /> Exit Zoom
                    </button>
                  )}
                  {viewMode === '360' && dragAngle !== 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDragAngle(0);
                      }}
                      className="px-3 py-1.5 rounded-full text-[11px] font-semibold bg-warm-alabaster/95 text-brand-dark border border-silver-border shadow-sm"
                    >
                      Reset Angle
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Share product"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (typeof navigator !== 'undefined' && navigator.share) {
                        navigator.share({ title: name, url: window.location.href }).catch(() => {});
                      } else {
                        toast.success('Product link copied');
                      }
                    }}
                    className="w-10 h-10 bg-warm-alabaster/95 border border-silver-border rounded-full flex items-center justify-center text-gray-700 hover:text-brand-teal transition-colors"
                  >
                    <Share2 size={17} />
                  </button>
                </div>

                {/* Bottom Helper Pill */}
                <div className="absolute bottom-6 left-6 pointer-events-none z-20">
                  <div className="bg-warm-alabaster/95 backdrop-blur-sm border border-silver-border px-3 py-1.5 rounded-full flex items-center gap-1.5 text-[11px] font-semibold text-brand-dark shadow-sm">
                    {viewMode === 'zoom' ? (
                      <>
                        <ZoomIn size={13} className="text-brand-teal" />
                        <span>{isZooming ? '2.2x Loupe · Double-click or tap Exit Zoom' : 'Double-click or double-tap to zoom'}</span>
                      </>
                    ) : (
                      <>
                        <RotateCw size={12} className="text-brand-rose-deep" />
                        <span>Swipe or drag left/right for 360° shimmer</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Interactive Skin-Tone & Outfit Previewer */}
              <div className="bg-brand-cream border border-silver-border rounded-2xl px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-teal-dark block">
                    Skin-Tone &amp; Outfit Previewer
                  </span>
                  <span className="text-xs text-gray-600">
                    {selectedSwatch.kind}: <strong>{selectedSwatch.name}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {outfitSwatches.map((swatch) => {
                    const active = selectedSwatch.name === swatch.name;
                    return (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => setSelectedSwatch(swatch)}
                        aria-label={`Preview against ${swatch.name} (${swatch.kind})`}
                        title={`${swatch.name} (${swatch.kind})`}
                        className={`w-7 h-7 rounded-full border transition-all duration-300 ${
                          active
                            ? 'ring-2 ring-brand-teal ring-offset-2 ring-offset-brand-cream scale-110 border-brand-dark'
                            : 'border-silver-border hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Product Details */}
          <div className="w-full lg:w-[44%] flex flex-col gap-6">
            <div>
              <div className="flex gap-2 mb-3">
                <span className="px-2.5 py-1 bg-teal-light text-brand-teal-dark text-[11px] font-semibold tracking-[0.08em] uppercase rounded">
                  {product.material || 'Handcrafted Brass'}
                </span>
                <span className="px-2.5 py-1 bg-rose-light text-brand-rose-deep text-[11px] font-semibold tracking-[0.08em] uppercase rounded">
                  {product.style || 'Heirloom Edit'}
                </span>
              </div>

              <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark mb-3 leading-tight">
                {name}
              </h1>

              <div className="flex items-center gap-2 mb-5">
                {(() => {
                  const liveCount = reviews.length || product.totalReviews || product.reviewCount || 0;
                  const liveAvg =
                    reviews.length > 0
                      ? Number(
                          (
                            reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
                          ).toFixed(1)
                        )
                      : Number(product.averageRating ?? product.rating ?? 4.8);
                  return (
                    <>
                      <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={14}
                            className={i < Math.round(liveAvg) ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-600 font-body tabular-nums">
                        {liveAvg} ({liveCount} Client Stories &amp; Collector Notes)
                      </span>
                    </>
                  );
                })()}
              </div>

              <div className="flex items-baseline gap-3 mb-3 tabular-nums">
                <span className="text-3xl md:text-4xl font-semibold text-brand-dark">₹{price.toLocaleString()}</span>
                {originalPrice > price && (
                  <>
                    <span className="text-lg text-gray-500 line-through">₹{originalPrice.toLocaleString()}</span>
                    <span className="text-brand-rose-deep font-semibold text-xs uppercase tracking-[0.08em]">
                      ({Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF)
                    </span>
                  </>
                )}
              </div>

              {/* Behind the Craft Micro-Story */}
              <p className="font-heading italic text-base md:text-lg text-gray-700 leading-snug border-l-2 border-brand-rose-gold pl-3.5 py-0.5 mb-2">
                Inspired by 19th-century Nizami &amp; temple craftsmanship, hand-set by master artisans for heirloom lustre.
              </p>
              <p className="text-xs text-gray-600 tracking-wide">
                Inclusive of all taxes · Complimentary Insured Delivery above ₹1,299
              </p>
            </div>

            {/* Scale & Proportion Reference */}
            <div className="bg-brand-cream border border-silver-border rounded-2xl p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-warm-alabaster border border-silver-border flex items-center justify-center shrink-0">
                <svg width="32" height="36" viewBox="0 0 32 36" fill="none" aria-hidden="true">
                  <path d="M16 4C11.5 4 8 7.5 8 12C8 15.5 9.5 18 11 20.5C12.2 22.5 12.5 24 12.5 25.5C12.5 27.5 14 29 16 29" stroke="#111C1A" strokeWidth="1.25" strokeLinecap="round" />
                  <path d="M16 14V32M16 32L13 28M16 32L19 28" stroke="#0B3B2E" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex-grow">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-brand-teal-dark mb-1">
                  <Ruler size={13} /> Scale &amp; Proportion
                </div>
                <p className="text-xs md:text-sm text-brand-dark font-medium tabular-nums">
                  Drop / Length: <strong>{dropLength}</strong> · Weight: <strong>{pieceWeight}</strong>
                </p>
                <p className="text-[11px] text-gray-600 mt-0.5">
                  Balanced for comfortable all-day &amp; festive wear.
                </p>
              </div>
            </div>

            {/* Custom Monogram / Initial Engraving Preview */}
            <div className="bg-brand-cream border border-silver-border rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex-grow">
                <label htmlFor="engraving-initials" className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-teal-dark block mb-1">
                  Optional Box / Charm Engraving
                </label>
                <input
                  id="engraving-initials"
                  type="text"
                  maxLength={5}
                  placeholder="Initials (e.g. N.S)"
                  value={engravingText}
                  onChange={(e) => setEngravingText(e.target.value.toUpperCase())}
                  className="w-full max-w-[180px] bg-warm-alabaster border border-silver-border rounded-lg px-3 py-1.5 text-xs font-medium text-brand-dark focus:outline-none focus:border-brand-teal"
                />
              </div>
              <div className="w-14 h-14 rounded-full border border-brand-rose-gold/60 bg-warm-alabaster flex items-center justify-center shrink-0">
                <span className="font-heading italic text-base font-semibold text-brand-rose-deep tracking-wider">
                  {engravingText.trim() || 'N·S'}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div ref={actionsRef} className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-grow bg-brand-teal text-white py-4 rounded-full font-body text-xs tracking-[0.08em] uppercase font-semibold hover:bg-brand-teal-dark transition-colors flex items-center justify-center gap-2.5"
              >
                <ShoppingBag size={16} /> Acquire Piece
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-grow bg-transparent border border-brand-dark text-brand-dark py-4 rounded-full font-body text-xs tracking-[0.08em] uppercase font-semibold hover:bg-brand-dark hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                Buy Now <ArrowRight size={16} />
              </button>
              <button
                onClick={handleWishlist}
                aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className={`w-12 h-12 border rounded-full flex items-center justify-center transition-colors shrink-0 ${
                  isWishlisted
                    ? 'bg-brand-rose-deep border-brand-rose-deep text-white'
                    : 'border-silver-border bg-white text-gray-700 hover:border-brand-rose-deep hover:text-brand-rose-deep'
                }`}
              >
                <Heart size={19} className={isWishlisted ? 'fill-white' : ''} />
              </button>
            </div>

            {/* Discreet Concierge Stylist Link */}
            <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-brand-cream border border-silver-border">
              <span className="text-xs text-gray-700">Unsure how to pair this with your outfit?</span>
              <a
                href={stylistWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-teal-dark hover:text-brand-rose-deep border-b border-brand-teal-dark pb-0.5 transition-colors shrink-0"
              >
                <MessageCircle size={13} /> Ask a Jewellery Stylist
              </a>
            </div>

            {/* Service & Pincode */}
            <div className="bg-brand-cream rounded-2xl p-5 border border-silver-border">
              <div className="flex items-center gap-3 mb-4">
                <MapPin size={16} className="text-brand-teal shrink-0" />
                <div className="flex-grow flex items-center border-b border-silver-border pb-1.5">
                  <input
                    type="text"
                    placeholder="Enter 6-digit pincode for delivery"
                    className="bg-transparent border-none focus:outline-none text-sm font-body w-full text-brand-dark placeholder:text-gray-500"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                  />
                  <button
                    onClick={checkPincode}
                    className="text-xs font-semibold text-brand-rose-deep uppercase tracking-[0.08em] px-3 py-1 hover:text-brand-teal transition-colors"
                  >
                    Check
                  </button>
                </div>
              </div>
              {pincodeStatus && <p className="text-xs text-brand-teal-dark font-medium mb-4 pl-7">{pincodeStatus}</p>}

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <Truck size={17} className="text-brand-teal" />
                  <span className="text-[11px] text-gray-700 font-medium">Free Shipping ₹499+</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <RotateCcw size={17} className="text-brand-teal" />
                  <span className="text-[11px] text-gray-700 font-medium">7-Day Returns</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <ShieldCheck size={17} className="text-brand-teal" />
                  <span className="text-[11px] text-gray-700 font-medium">Anti-Tarnish Seal</span>
                </div>
              </div>
            </div>

            {/* Care & Storage Accordions */}
            <div className="flex flex-col border-t border-silver-border">
              {[
                {
                  id: 'details',
                  title: 'Craftsmanship & Details',
                  content:
                    product.description ||
                    'Handcrafted on a skin-safe, nickel-free brass base with 1-micron antique micro-gold plating and hand-set stones.',
                },
                {
                  id: 'care',
                  title: 'Care, Storage & Polish Longevity',
                  content:
                    product.careInstructions ||
                    '• Store each piece individually in your Niralisai anti-moisture velvet box or zip pouch.\n• Apply perfume, hairspray, and lotions before putting on your jewellery.\n• Wipe gently with a soft dry cotton cloth after wear to preserve micro-gold polish longevity.',
                },
                {
                  id: 'shipping',
                  title: 'Shipping, Velvet Packaging & Returns',
                  content:
                    'Dispatched within 24 hours in our signature velvet keepsake box with a wax-sealed care card. Delivered across India in 2–5 business days with a 7-day hassle-free return policy.',
                },
              ].map((item) => (
                <div key={item.id} className="border-b border-silver-border">
                  <button
                    onClick={() => setActiveTab(activeTab === item.id ? '' : item.id)}
                    className="w-full py-4 flex justify-between items-center text-left"
                  >
                    <span className="font-heading text-xl font-semibold text-brand-dark">{item.title}</span>
                    <ChevronRight
                      size={18}
                      className={`text-brand-rose-deep transition-transform duration-300 ${activeTab === item.id ? 'rotate-90' : ''}`}
                    />
                  </button>
                  {activeTab === item.id && (
                    <div className="pb-5 text-sm text-gray-700 font-body leading-relaxed whitespace-pre-line">
                      {item.content}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Client Stories & Collector Notes */}
        <section className="mt-16 md:mt-20 pt-10 border-t border-silver-border">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
                Verified Collectors
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
                Client Stories &amp; Notes
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-dark tabular-nums">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={14} className="fill-amber-400" />
                ))}
              </div>
              <span>
                {reviews.length > 0
                  ? (
                      reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length
                    ).toFixed(1)
                  : product.averageRating || product.rating || 4.8}{' '}
                / 5 ({reviews.length || product.totalReviews || product.reviewCount || 0} notes)
              </span>
            </div>
          </div>

          {reviews.length === 0 ? (
            <div className="bg-brand-cream border border-silver-border rounded-2xl p-6 text-center text-sm text-brand-silver-deep">
              Be the first collector to share a 5-star note on this piece after delivery from your{' '}
              <Link href="/orders" className="text-brand-emerald font-semibold hover:underline">
                My Orders
              </Link>{' '}
              page.
            </div>
          ) : (
            <div
              className={`grid gap-5 ${
                reviews.length === 1
                  ? 'grid-cols-1 max-w-lg'
                  : reviews.length === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {reviews.map((rev, idx) => {
                const displayName = (rev.userName || 'Verified Collector').trim();
                const initial = displayName.charAt(0).toUpperCase();
                const cleanTitle =
                  rev.title && !/^\d\s*★?\s*Review$/i.test(rev.title.trim()) ? rev.title.trim() : '';

                return (
                  <div
                    key={rev._id || idx}
                    className="bg-brand-cream border border-silver-border rounded-2xl p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex text-amber-400 gap-0.5">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < Math.round(rev.rating || 5)
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-gray-300'
                              }
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-light text-brand-emerald text-[10px] font-semibold uppercase tracking-[0.06em]">
                          <CheckCircle2 size={11} /> Verified Buyer
                        </span>
                      </div>

                      {cleanTitle && (
                        <p className="font-heading text-xl font-semibold text-brand-dark mb-1.5">
                          {cleanTitle}
                        </p>
                      )}
                      <p className="font-body text-sm text-gray-700 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-silver-border flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-7 h-7 rounded-full bg-brand-emerald text-white text-xs font-semibold flex items-center justify-center shrink-0">
                          {initial}
                        </span>
                        <span className="text-xs font-semibold text-brand-dark capitalize truncate">
                          {displayName}
                        </span>
                      </div>
                      {rev.createdAt && (
                        <span className="text-[11px] text-brand-silver-deep tabular-nums shrink-0">
                          {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Complete the Look ("Styled With") */}
        <section className="mt-20 md:mt-24 pt-12 border-t border-silver-border">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold block mb-1.5">
                Curated 3-Piece Pairing
              </span>
              <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
                Curated to Pair With
              </h2>
            </div>

            <button
              onClick={handleAddCompleteSet}
              className="inline-flex items-center gap-2.5 bg-brand-teal text-white px-7 py-3.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors tabular-nums self-start md:self-auto"
            >
              <Sparkles size={15} /> Add Complete Set to Bag · ₹{setTotal.toLocaleString()}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <ProductCard
              id={id}
              name={name}
              price={price}
              originalPrice={originalPrice}
              image={displayImage}
              category={product.category || 'Featured'}
              style="Main Piece"
            />
            {styledWithPieces.map((p) => (
              <ProductCard key={p.id} {...p} />
            ))}
          </div>
        </section>
      </div>

      {/* Sticky Mobile "Quick Buy" Glass Bar */}
      {showMobileBar && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-[#FAF9F6]/95 backdrop-blur-md border-t border-silver-border px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-lg overflow-hidden border border-silver-border bg-brand-cream shrink-0 relative">
              <Image src={displayImage} alt={name} fill sizes="48px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-brand-dark truncate">{name}</p>
              <p className="text-sm font-semibold text-brand-teal-dark tabular-nums">₹{price.toLocaleString()}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleAddToCart}
            className="bg-brand-teal text-white px-5 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.08em] shrink-0 flex items-center gap-1.5"
          >
            <ShoppingBag size={14} /> Acquire
          </button>
        </div>
      )}
    </div>
  );
}
