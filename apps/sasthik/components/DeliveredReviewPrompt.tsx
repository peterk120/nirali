'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Star, X, Sparkles, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/authStore';
import fetcher, { getMyOrders } from '@/lib/api';

export default function DeliveredReviewPrompt() {
  const pathname = usePathname();
  const { isLoggedIn } = useAuthStore();
  const [deliveredOrder, setDeliveredOrder] = useState<any>(null);
  const [visible, setVisible] = useState(false);

  const isExcluded =
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/checkout') ||
    pathname?.startsWith('/orders') ||
    pathname?.startsWith('/login');

  useEffect(() => {
    if (!isLoggedIn || isExcluded) return;

    let active = true;
    Promise.all([
      getMyOrders(),
      fetcher<{ productIds: string[] }>('/reviews/my').catch(() => ({ success: false, data: { productIds: [] } })),
    ])
      .then(([ordersRes, myReviewsRes]) => {
        if (!active || !ordersRes.success || !ordersRes.data?.data) return;
        const orders = Array.isArray(ordersRes.data.data) ? ordersRes.data.data : [];
        const reviewedSet = new Set(
          myReviewsRes.success && Array.isArray(myReviewsRes.data?.productIds)
            ? myReviewsRes.data.productIds
            : []
        );

        const delivered = orders.find((o: any) => {
          if (o.status !== 'delivered') return false;
          const id = o._id || o.id;
          try {
            if (localStorage.getItem(`niralisai_review_prompt_dismissed_${id}`)) return false;
          } catch {
            // ignore
          }
          const items = Array.isArray(o.items) ? o.items : [];
          const hasUnreviewedItem = items.some((it: any) => !reviewedSet.has(String(it.productId)));
          return hasUnreviewedItem;
        });

        if (!delivered) return;
        setDeliveredOrder(delivered);
        setVisible(true);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isLoggedIn, isExcluded]);

  if (!visible || !deliveredOrder || isExcluded) return null;

  const orderId = deliveredOrder._id || deliveredOrder.id;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(`niralisai_review_prompt_dismissed_${orderId}`, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-[320px] bg-warm-alabaster border border-silver-border rounded-2xl p-4 shadow-lg">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-full bg-brand-emerald text-white flex items-center justify-center shrink-0">
            <Sparkles size={14} />
          </span>
          <p className="font-heading text-base font-semibold text-brand-dark leading-tight">
            Your piece arrived!
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss review reminder"
          className="p-1 text-gray-400 hover:text-brand-dark"
        >
          <X size={15} />
        </button>
      </div>

      <p className="text-xs text-gray-600 leading-relaxed mb-3">
        Order <strong className="text-brand-dark">#{deliveredOrder.orderNumber}</strong> was delivered. Share a quick 5-star note!
      </p>

      <div className="flex items-center justify-between gap-2">
        <div className="flex text-amber-400">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={13} className="fill-amber-400" />
          ))}
        </div>
        <Link
          href={`/orders/${orderId}` as any}
          onClick={dismiss}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-emerald text-white text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors"
        >
          Leave Note <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
