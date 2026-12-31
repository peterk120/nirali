'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShoppingBag, Clock, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { getMyOrders } from '@/lib/api';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await getMyOrders();
        if (response.success && response.data) {
          setOrders(response.data.data || []);
        } else {
          setError(response.message || 'Failed to fetch orders');
        }
      } catch {
        setError('An unexpected error occurred');
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-emerald-light text-brand-emerald border-emerald-medium';
    }
  };

  return (
    <div className="min-h-screen bg-warm-alabaster py-10 md:py-14">
      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
        <header className="mb-10 pb-6 border-b border-silver-border">
          <span className="text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-semibold block mb-1.5">
            Member History
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-brand-dark mb-2">
            My Orders
          </h1>
          <p className="text-sm text-brand-silver-deep font-body">
            Track and manage your Niralisai Jewels collection.
          </p>
        </header>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-brand-emerald mb-4" size={32} />
            <p className="text-brand-silver-deep font-body uppercase tracking-[0.08em] text-xs font-semibold">
              Loading your order history...
            </p>
          </div>
        ) : error ? (
          <div className="bg-brand-cream border border-silver-border p-8 rounded-2xl text-center">
            <AlertCircle className="mx-auto text-brand-silver-deep mb-3" size={28} />
            <p className="text-brand-dark font-semibold text-sm mb-4">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald underline"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 px-6 bg-brand-cream border border-silver-border rounded-2xl">
            <div className="w-16 h-16 bg-warm-alabaster border border-silver-border rounded-full flex items-center justify-center mx-auto mb-5">
              <ShoppingBag className="text-brand-emerald" size={26} />
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-brand-dark mb-2">
              No Orders Yet
            </h3>
            <p className="text-sm text-brand-silver-deep font-body mb-7 max-w-sm mx-auto">
              Your order history is empty. Start exploring our artisanal collection.
            </p>
            <Link
              href="/jewellery"
              className="inline-block bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-emerald-dark transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => (
              <motion.div
                key={order._id || order.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden"
              >
                <div className="p-5 sm:p-6 bg-brand-cream border-b border-silver-border flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-5 sm:gap-6">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-0.5">
                        Order Date
                      </p>
                      <p className="text-sm font-semibold text-brand-dark tabular-nums">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-silver-border hidden sm:block" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-0.5">
                        Order Number
                      </p>
                      <p className="text-sm font-semibold text-brand-emerald tabular-nums">
                        {order.orderNumber}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-silver-border hidden sm:block" />
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-0.5">
                        Total Amount
                      </p>
                      <p className="text-sm font-semibold text-brand-dark tabular-nums">
                        ₹{Number(order.total || 0).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3.5 py-1.5 rounded-full border text-[11px] font-semibold uppercase tracking-[0.08em] ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {String(order.status).replace(/_/g, ' ')}
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex flex-col gap-4">
                    {order.items.slice(0, 3).map((item: any, idx: number) => (
                      <div key={idx} className="flex gap-4 items-center">
                        <div className="w-16 h-16 bg-brand-cream border border-silver-border rounded-xl overflow-hidden shrink-0">
                          <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow min-w-0">
                          <h4 className="text-sm font-semibold text-brand-dark truncate">{item.productName}</h4>
                          <p className="text-xs text-brand-silver-deep tabular-nums">
                            Qty: {item.quantity} · Size: {item.size || 'Standard'}
                          </p>
                        </div>
                        <div className="text-right tabular-nums">
                          <p className="text-sm font-semibold text-brand-dark">
                            ₹{Number(item.totalPrice || 0).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-brand-silver-deep">...and {order.items.length - 3} more items</p>
                    )}
                  </div>

                  <div className="mt-6 pt-5 border-t border-silver-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-brand-silver-deep text-xs tabular-nums">
                      <Clock size={14} />
                      <span>
                        Estimated Delivery:{' '}
                        {order.estimatedDelivery
                          ? new Date(order.estimatedDelivery).toLocaleDateString()
                          : 'Pending Dispatch'}
                      </span>
                    </div>
                    <Link
                      href={`/my-orders/${order._id || order.id}` as any}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald hover:text-brand-emerald-dark transition-colors"
                    >
                      View Details <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
