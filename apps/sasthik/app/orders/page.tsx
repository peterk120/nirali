'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/authStore';
import { Package, Calendar, ArrowRight, ArrowLeft, Loader2, ExternalLink, Star } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function OrdersPage() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/orders/my-orders`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();
        if (data.success) {
          setOrders(data.data.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch orders', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-warm-alabaster flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-brand-emerald animate-spin mb-4" />
        <p className="text-xs uppercase tracking-[0.08em] text-brand-silver-deep font-semibold">
          Fetching your order history...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-warm-alabaster py-8 md:py-12">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-8"
        >
          <ArrowLeft size={15} /> Back to Collection
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10 pb-6 border-b border-silver-border">
          <div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-semibold block mb-1.5">
              Order History
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-brand-dark">
              My Orders
            </h1>
          </div>
          <p className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep tabular-nums">
            {orders.length} {orders.length === 1 ? 'Order' : 'Orders'}
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-brand-cream rounded-2xl p-10 sm:p-14 text-center border border-silver-border max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-warm-alabaster border border-silver-border rounded-full flex items-center justify-center mx-auto mb-6">
              <Package size={28} className="text-brand-emerald" />
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-brand-dark mb-2">No Orders Yet</h3>
            <p className="text-sm text-brand-silver-deep font-body mb-8 max-w-sm mx-auto leading-relaxed">
              Your collection journey is just beginning. Explore our handcrafted pieces to place your first order.
            </p>
            <Link
              href="/jewellery"
              className="inline-block bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors"
            >
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-brand-cream rounded-2xl overflow-hidden border border-silver-border hover:border-brand-silver transition-colors duration-300"
              >
                <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-silver-border">
                  {/* Order Meta */}
                  <div className="p-5 sm:p-6 bg-brand-cream lg:w-72 shrink-0">
                    <div className="space-y-3.5">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-1">
                          Order ID
                        </p>
                        <p className="text-sm font-semibold text-brand-dark flex items-center gap-2 tabular-nums">
                          #{order.orderNumber}
                          <ExternalLink size={12} className="text-brand-emerald" />
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-1">
                          Date
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-700 font-body tabular-nums">
                          <Calendar size={14} className="text-brand-emerald" />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                      </div>
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold mb-1">
                          Status
                        </p>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] ${
                            order.status === 'delivered'
                              ? 'bg-emerald-50 text-emerald-800'
                              : order.status === 'pending'
                              ? 'bg-amber-50 text-amber-800'
                              : 'bg-emerald-light text-brand-emerald'
                          }`}
                        >
                          {String(order.status).replace(/_/g, ' ')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Items Summary */}
                  <div className="flex-grow p-5 sm:p-6 bg-warm-alabaster">
                    <div className="flex flex-wrap gap-3 mb-4">
                      {order.items.slice(0, 4).map((item: any, idx: number) => (
                        <div
                          key={idx}
                          className="w-16 h-16 rounded-xl overflow-hidden border border-silver-border bg-brand-cream shrink-0 flex items-center justify-center"
                        >
                          {item.productImage ? (
                            <Image
                              src={item.productImage}
                              alt={item.productName || 'Niralisai Jewellery'}
                              width={64}
                              height={64}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-heading italic text-sm text-brand-emerald">N</span>
                          )}
                        </div>
                      ))}
                      {order.items.length > 4 && (
                        <div className="w-16 h-16 rounded-xl bg-brand-cream flex items-center justify-center text-xs font-semibold text-brand-emerald border border-silver-border tabular-nums">
                          +{order.items.length - 4}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-body text-gray-700 leading-relaxed mb-2">
                        {order.items[0]?.productName}{' '}
                        {order.items.length > 1 && `and ${order.items.length - 1} more items`}
                      </p>
                      <p className="text-lg font-semibold text-brand-dark tabular-nums">
                        ₹{Number(order.total || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="p-5 sm:p-6 flex items-center justify-between lg:justify-center lg:flex-col gap-3 lg:w-48 bg-warm-alabaster">
                    <Link
                      href={`/orders/${order._id}` as any}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald hover:text-brand-emerald-dark transition-colors group/link"
                    >
                      View Details
                      <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                    </Link>
                    {order.status === 'delivered' ? (
                      <Link
                        href={`/orders/${order._id}` as any}
                        className="inline-flex items-center gap-1.5 bg-brand-emerald text-white px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors"
                      >
                        <Star size={12} className="fill-amber-300 text-amber-300" /> Rate Product
                      </Link>
                    ) : !['cancelled', 'returned', 'refund_initiated', 'refunded'].includes(order.status) ? (
                      <Link
                        href="/track-order"
                        className="bg-brand-cream border border-silver-border text-brand-dark px-4 py-2 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald transition-colors"
                      >
                        Track Order
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
