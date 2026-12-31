'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/authStore';
import {
  ArrowLeft,
  Package,
  Truck,
  MapPin,
  Calendar,
  CreditCard,
  CheckCircle2,
  Loader2,
  Info,
  ShoppingBag,
  Phone,
  Mail,
  RotateCcw,
  Star,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { requestOrderReturn, submitReview } from '@/lib/api';
import toast from 'react-hot-toast';

const FLIPKART_STEPS = [
  { key: 'ordered', label: 'Ordered' },
  { key: 'confirmed', label: 'Packed & Ready' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

function getStepIndex(status: string): number {
  const s = (status || '').toLowerCase();
  if (s === 'delivered' || s === 'returned' || s === 'refund_initiated' || s === 'refunded') return 3;
  if (s === 'shipped' || s === 'out_for_delivery') return 2;
  if (s === 'confirmed' || s === 'processing' || s === 'packed') return 1;
  return 0;
}

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { token } = useAuthStore();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showFullHistory, setShowFullHistory] = useState(false);

  // Return modal state
  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [returnReason, setReturnReason] = useState('Damaged or defective piece');
  const [returnNote, setReturnNote] = useState('');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  // Review modal state
  const [reviewItem, setReviewItem] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewedIds, setReviewedIds] = useState<string[]>([]);

  const fetchOrderDetails = async () => {
    if (!token || !id) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setOrder(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch order details', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
    if (token) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/reviews/my`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((d) => {
          if (d.success && Array.isArray(d.data?.productIds)) {
            setReviewedIds(d.data.productIds);
          }
        })
        .catch(() => {});
    }
  }, [token, id]);

  const handleReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setSubmittingReturn(true);
    try {
      const res = await requestOrderReturn(order._id || order.id, {
        reason: returnReason,
        note: returnNote,
      });
      if (res.success && res.data) {
        toast.success(res.message || 'Return request submitted!');
        setOrder(res.data);
        setReturnModalOpen(false);
        setReturnNote('');
      } else {
        toast.error(res.error?.message || res.message || 'Could not submit return request');
      }
    } finally {
      setSubmittingReturn(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewItem || !reviewComment.trim()) {
      toast.error('Please write a short review comment');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await submitReview({
        productId: reviewItem.productId,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
        productType: 'jewellery',
      });
      if (res.success) {
        toast.success('Thank you! Your review has been published.');
        setReviewedIds((prev) => [...prev, reviewItem.productId]);
        try {
          if (order) {
            localStorage.setItem(`niralisai_review_prompt_dismissed_${order._id || order.id}`, '1');
          }
        } catch {
          // ignore
        }
        setReviewItem(null);
        setReviewTitle('');
        setReviewComment('');
        setReviewRating(5);
      } else {
        toast.error(res.error?.message || 'Could not submit review');
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-warm-alabaster flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-brand-emerald animate-spin mb-4" />
        <p className="text-xs uppercase tracking-[0.08em] text-brand-silver-deep font-semibold">
          Loading order details...
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-[60vh] bg-warm-alabaster flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 bg-brand-cream border border-silver-border rounded-full flex items-center justify-center mb-5">
          <Info size={26} className="text-brand-emerald" />
        </div>
        <h3 className="font-heading text-2xl font-semibold text-brand-dark mb-2">Order Not Found</h3>
        <p className="text-sm text-brand-silver-deep font-body mb-6 max-w-sm">
          We couldn&apos;t find the details for this order.
        </p>
        <Link
          href="/orders"
          className="bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors"
        >
          Back to My Orders
        </Link>
      </div>
    );
  }

  const isDelivered = order.status === 'delivered';
  const isReturnFlow = ['returned', 'refund_initiated', 'refunded'].includes(order.status);
  const isCancelled = order.status === 'cancelled';
  const activeStep = getStepIndex(order.status);

  return (
    <div className="min-h-screen bg-warm-alabaster pb-20 font-body">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <Link
          href="/orders"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-6"
        >
          <ArrowLeft size={15} /> All Orders
        </Link>

        {/* Order Header Card */}
        <div className="bg-brand-cream rounded-2xl border border-silver-border p-6 sm:p-8 mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] ${
                  isDelivered || order.status === 'refunded'
                    ? 'bg-emerald-50 text-emerald-800'
                    : isCancelled
                    ? 'bg-red-50 text-red-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {String(order.status).replace(/_/g, ' ')}
              </span>
              <span className="text-xs text-brand-silver-deep font-medium flex items-center gap-1.5 tabular-nums">
                <Calendar size={13} />
                {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark tabular-nums">
              #{order.orderNumber}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isDelivered && !isReturnFlow && !isCancelled && (
              <Link
                href={(order.trackingUrl || '/track-order') as any}
                target={order.trackingUrl ? '_blank' : undefined}
                className="bg-brand-emerald text-white px-6 py-3 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors flex items-center gap-2"
              >
                <Package size={15} /> Track Shipment
              </Link>
            )}

            {isDelivered && (
              <button
                type="button"
                onClick={() => setReturnModalOpen(true)}
                className="border border-brand-dark text-brand-dark px-6 py-3 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-dark hover:text-white transition-colors flex items-center gap-2"
              >
                <RotateCcw size={15} /> Request Return
              </button>
            )}

            {isReturnFlow && (
              <div className="px-4 py-2.5 rounded-xl bg-warm-alabaster border border-silver-border text-xs text-brand-dark font-medium">
                {order.status === 'refunded'
                  ? `Refunded ₹${Number(order.returnDetails?.refundAmount || order.total || 0).toLocaleString()} to original payment method`
                  : 'Return received / under quality inspection'}
              </div>
            )}
          </div>
        </div>

        {/* Flipkart-Style Compact Horizontal Order Stepper */}
        {!isCancelled && (
          <div className="bg-warm-alabaster rounded-2xl border border-silver-border p-6 sm:p-7 mb-6">
            <div className="relative flex items-start justify-between">
              <div className="absolute top-4 left-6 right-6 h-0.5 bg-silver-border" />
              <div
                className="absolute top-4 left-6 h-0.5 bg-brand-emerald transition-all duration-500"
                style={{ width: `calc(${(activeStep / (FLIPKART_STEPS.length - 1)) * 100}% - 3rem)` }}
              />
              {FLIPKART_STEPS.map((step, i) => {
                const done = i <= activeStep;
                return (
                  <div key={step.key} className="relative z-10 flex flex-col items-center text-center w-1/4">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${
                        done
                          ? 'bg-brand-emerald border-brand-emerald text-white'
                          : 'bg-warm-alabaster border-silver-border text-gray-400'
                      }`}
                    >
                      <CheckCircle2 size={15} />
                    </div>
                    <span
                      className={`mt-2 text-[11px] font-semibold uppercase tracking-[0.06em] ${
                        done ? 'text-brand-dark' : 'text-gray-400'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {Array.isArray(order.history) && order.history.length > 0 && (
              <div className="mt-5 pt-4 border-t border-silver-border">
                <button
                  type="button"
                  onClick={() => setShowFullHistory((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-emerald hover:underline"
                >
                  {showFullHistory ? 'Hide detailed updates' : 'View detailed updates'}
                  {showFullHistory ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showFullHistory && (
                  <div className="mt-3 space-y-2.5 text-xs text-gray-600">
                    {order.history
                      .slice()
                      .reverse()
                      .map((h: any, idx: number) => (
                        <div key={idx} className="flex flex-wrap items-center justify-between gap-2">
                          <span>
                            <strong className="uppercase text-brand-dark">{h.status}:</strong> {h.message}
                          </span>
                          <span className="text-[11px] text-gray-500 tabular-nums">
                            {new Date(h.timestamp).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items + Summary (2/3) */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-warm-alabaster rounded-2xl border border-silver-border overflow-hidden">
              <div className="px-6 py-4 border-b border-silver-border bg-brand-cream flex items-center justify-between">
                <h2 className="font-heading text-2xl font-semibold text-brand-dark flex items-center gap-2.5">
                  <ShoppingBag size={18} className="text-brand-emerald" />
                  Items ({order.items.length})
                </h2>
              </div>

              <div className="divide-y divide-silver-border">
                {order.items.map((item: any, idx: number) => {
                  const alreadyReviewed = reviewedIds.includes(item.productId);
                  return (
                    <div
                      key={idx}
                      className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5"
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden border border-silver-border bg-brand-cream shrink-0 flex items-center justify-center">
                        {item.productImage ? (
                          <Image
                            src={item.productImage}
                            alt={item.productName || 'Niralisai Jewellery'}
                            width={80}
                            height={80}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-heading italic text-base text-brand-emerald">N</span>
                        )}
                      </div>

                      <div className="flex-grow min-w-0">
                        <Link
                          href={`/product/${item.productId}` as any}
                          className="font-heading text-xl font-semibold text-brand-dark hover:text-brand-emerald transition-colors block truncate"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-brand-silver-deep mt-0.5 tabular-nums">
                          Qty: {item.quantity} · Size: {item.size || 'Standard'} · ₹
                          {Number(item.unitPrice || 0).toLocaleString('en-IN')} each
                        </p>

                        {isDelivered && (
                          <div className="mt-3">
                            {alreadyReviewed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                <CheckCircle2 size={14} /> Review Submitted
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setReviewItem(item)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-cream border border-silver-border text-xs font-semibold text-brand-dark hover:border-brand-emerald hover:text-brand-emerald transition-colors"
                              >
                                <Star size={13} className="text-amber-500 fill-amber-400" /> Write a Review
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="text-left sm:text-right shrink-0 tabular-nums">
                        <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold">
                          Subtotal
                        </p>
                        <p className="text-lg font-semibold text-brand-dark">
                          ₹{Number(item.totalPrice || 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Financial Summary */}
              <div className="bg-brand-dark p-6 sm:p-8 text-white">
                <div className="space-y-2.5 max-w-xs ml-auto text-xs tabular-nums">
                  <div className="flex justify-between text-white/75">
                    <span>Subtotal</span>
                    <span>₹{Number(order.subtotal || 0).toLocaleString('en-IN')}</span>
                  </div>
                  {Number(order.discount || 0) > 0 && (
                    <div className="flex justify-between text-silver-light">
                      <span>Discount</span>
                      <span>- ₹{Number(order.discount).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-white/75">
                    <span>Insured Delivery</span>
                    <span>{order.shippingCost === 0 ? 'COMPLIMENTARY' : `₹${order.shippingCost}`}</span>
                  </div>
                  <div className="h-px bg-white/15 my-2" />
                  <div className="flex justify-between items-baseline">
                    <span className="font-heading text-lg font-semibold">Total</span>
                    <span className="font-heading text-2xl font-semibold text-silver-light">
                      ₹{Number(order.total || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Info (1/3) */}
          <div className="space-y-6">
            <section className="bg-brand-cream rounded-2xl border border-silver-border overflow-hidden">
              <div className="px-6 py-4 border-b border-silver-border">
                <h3 className="font-heading text-xl font-semibold text-brand-dark flex items-center gap-2.5">
                  <Truck size={18} className="text-brand-emerald" /> Delivery Address
                </h3>
              </div>
              <div className="p-6 bg-warm-alabaster space-y-3 text-xs text-gray-600">
                <p className="text-sm font-semibold text-brand-dark">
                  {order.shippingAddress?.firstName} {order.shippingAddress?.lastName}
                </p>
                <div className="flex gap-2">
                  <MapPin size={14} className="shrink-0 mt-0.5 text-brand-emerald" />
                  <p className="leading-relaxed">
                    {order.shippingAddress?.street}, {order.shippingAddress?.city},{' '}
                    {order.shippingAddress?.state}, {order.shippingAddress?.pincode}
                  </p>
                </div>
                <div className="pt-3 border-t border-silver-border space-y-2 tabular-nums">
                  <div className="flex items-center gap-2">
                    <Phone size={13} className="text-brand-emerald" /> {order.shippingAddress?.phone}
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail size={13} className="text-brand-emerald" /> {order.shippingAddress?.email}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-brand-cream rounded-2xl border border-silver-border overflow-hidden">
              <div className="px-6 py-4 border-b border-silver-border">
                <h3 className="font-heading text-xl font-semibold text-brand-dark flex items-center gap-2.5">
                  <CreditCard size={18} className="text-brand-emerald" /> Payment
                </h3>
              </div>
              <div className="p-6 bg-warm-alabaster space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-brand-dark uppercase tracking-[0.08em]">
                    {order.paymentMethod}
                  </span>
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-[0.08em] px-2.5 py-1 rounded-full ${
                      order.paymentStatus === 'paid'
                        ? 'bg-emerald-50 text-emerald-700'
                        : order.paymentStatus === 'refunded'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
                {order.razorpayPaymentId && (
                  <p className="text-[11px] font-mono text-gray-500 break-all">
                    Txn: {order.razorpayPaymentId}
                  </p>
                )}
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Return Request Modal */}
      {returnModalOpen && (
        <div className="fixed inset-0 z-[120] bg-brand-dark/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-silver-border flex items-center justify-between">
              <h3 className="font-heading text-2xl font-semibold text-brand-dark">Request Return</h3>
              <button
                type="button"
                aria-label="Close return modal"
                onClick={() => setReturnModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-warm-alabaster text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReturnSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mb-1.5">
                  Reason for Return
                </label>
                <select
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full p-3 rounded-xl border border-silver-border bg-brand-cream text-sm text-brand-dark"
                >
                  <option value="Damaged or defective piece">Damaged or defective piece</option>
                  <option value="Wrong item received">Wrong item received</option>
                  <option value="Size or fit issue">Size or fit issue</option>
                  <option value="Quality not as expected">Quality not as expected</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mb-1.5">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  value={returnNote}
                  onChange={(e) => setReturnNote(e.target.value)}
                  placeholder="Share any details to help our quality team..."
                  className="w-full p-3 rounded-xl border border-silver-border bg-brand-cream text-sm text-brand-dark"
                />
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Once our team receives and inspects the returned package, your refund of{' '}
                <strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong> will be credited back to your original payment method.
              </p>
              <button
                type="submit"
                disabled={submittingReturn}
                className="w-full py-3.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors disabled:opacity-50"
              >
                {submittingReturn ? 'Submitting...' : 'Submit Return Request'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {reviewItem && (
        <div className="fixed inset-0 z-[120] bg-brand-dark/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-silver-border flex items-center justify-between">
              <h3 className="font-heading text-2xl font-semibold text-brand-dark">Review Your Piece</h3>
              <button
                type="button"
                aria-label="Close review modal"
                onClick={() => setReviewItem(null)}
                className="p-1.5 rounded-full hover:bg-warm-alabaster text-gray-600"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleReviewSubmit} className="p-6 space-y-4">
              <p className="text-sm font-semibold text-brand-dark">{reviewItem.productName}</p>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mb-2">
                  Your Rating
                </label>
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`Rate ${star} stars`}
                      onClick={() => setReviewRating(star)}
                      className="p-1"
                    >
                      <Star
                        size={24}
                        className={
                          star <= reviewRating
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-gray-300'
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mb-1.5">
                  Headline (Optional)
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="e.g. Stunning craftsmanship!"
                  className="w-full p-3 rounded-xl border border-silver-border bg-brand-cream text-sm text-brand-dark"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mb-1.5">
                  Your Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how the finish, weight, and packaging felt..."
                  className="w-full p-3 rounded-xl border border-silver-border bg-brand-cream text-sm text-brand-dark"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors disabled:opacity-50"
              >
                {submittingReview ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
