'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Truck,
  Package,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { trackOrderPublic } from '@/lib/api';
import toast from 'react-hot-toast';

const TRACK_STEPS = [
  { id: 'pending', label: 'Order Placed', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { id: 'processing', label: 'Crafting / QC', icon: Package },
  { id: 'packed', label: 'Packed', icon: Package },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [contact, setContact] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderData, setOrderData] = useState<any>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNumber.trim() || !contact.trim()) {
      toast.error('Please enter both Order Number and Phone / Email');
      return;
    }
    setLoading(true);
    try {
      const res = await trackOrderPublic(orderNumber.trim(), contact.trim());
      if (res.success && res.data) {
        setOrderData(res.data);
      } else {
        setOrderData(null);
        toast.error(res.error?.message || 'Order not found');
      }
    } finally {
      setLoading(false);
    }
  };

  const currentIdx = orderData
    ? Math.max(
        0,
        TRACK_STEPS.findIndex((s) => s.id === orderData.status)
      )
    : 0;

  return (
    <div className="bg-warm-alabaster min-h-screen py-14 md:py-20 px-6">
      <div className="container mx-auto max-w-3xl">
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-2">
            Live Order Status
          </span>
          <h1 className="font-heading text-4xl md:text-5xl font-semibold text-brand-dark mb-3">
            Track Your <span className="italic text-brand-emerald">Heirloom</span>
          </h1>
          <p className="text-sm text-gray-600 max-w-md mx-auto">
            Enter your Order Number and the phone number or email used at checkout to view live dispatch &amp; courier tracking.
          </p>
        </div>

        {/* Lookup Form */}
        <form
          onSubmit={handleTrack}
          className="bg-brand-cream border border-silver-border rounded-2xl p-6 md:p-8 mb-10 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1.5">
                Order Number
              </label>
              <input
                type="text"
                placeholder="e.g. ORD-123456-AB12"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-silver-border bg-warm-alabaster text-sm text-brand-dark focus:outline-none focus:border-brand-emerald"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1.5">
                Phone Number or Email
              </label>
              <input
                type="text"
                placeholder="e.g. 9876543210 or you@email.com"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-silver-border bg-warm-alabaster text-sm text-brand-dark focus:outline-none focus:border-brand-emerald"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-emerald text-white py-3.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Search size={15} /> {loading ? 'Locating Order...' : 'Track Order'}
          </button>
        </form>

        {/* Tracking Result */}
        {orderData && (
          <div className="bg-brand-cream border border-silver-border rounded-2xl p-6 md:p-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-silver-border">
              <div>
                <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block">
                  Order #{orderData.orderNumber}
                </span>
                <h2 className="font-heading text-2xl md:text-3xl font-semibold text-brand-dark capitalize mt-0.5">
                  Status: {String(orderData.status).replace(/_/g, ' ')}
                </h2>
              </div>
              <div className="text-left sm:text-right tabular-nums">
                <span className="text-xs text-gray-600 block">Order Total</span>
                <span className="text-xl font-semibold text-brand-dark">
                  ₹{Number(orderData.total || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Courier & AWB Banner */}
            {(orderData.courierPartner || orderData.trackingNumber) && (
              <div className="p-4 rounded-xl bg-warm-alabaster border border-silver-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-emerald flex items-center gap-1.5">
                    <Truck size={14} /> Courier Dispatch Details
                  </p>
                  <p className="text-sm text-brand-dark font-medium tabular-nums">
                    {orderData.courierPartner || 'Courier Partner'} · AWB:{' '}
                    <strong>{orderData.trackingNumber || 'Assigned'}</strong>
                  </p>
                </div>
                {orderData.trackingUrl && (
                  <a
                    href={orderData.trackingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors self-start sm:self-auto"
                  >
                    Track Live on Courier <ExternalLink size={13} />
                  </a>
                )}
              </div>
            )}

            {/* 7-Step Progress */}
            {orderData.status !== 'cancelled' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3 pt-2">
                {TRACK_STEPS.map((step, i) => {
                  const Icon = step.icon;
                  const done = i <= currentIdx;
                  return (
                    <div
                      key={step.id}
                      className={`p-3 rounded-xl border text-center flex flex-col items-center gap-2 ${
                        done
                          ? 'bg-warm-alabaster border-brand-emerald text-brand-dark'
                          : 'bg-warm-alabaster/40 border-silver-border text-gray-400'
                      }`}
                    >
                      <Icon
                        size={18}
                        className={done ? 'text-brand-emerald' : 'text-gray-400'}
                      />
                      <span className="text-[11px] font-semibold leading-tight">{step.label}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Activity History */}
            {Array.isArray(orderData.history) && orderData.history.length > 0 && (
              <div className="pt-4 border-t border-silver-border space-y-3">
                <h3 className="text-xs uppercase tracking-[0.08em] font-semibold text-gray-600">
                  Timeline Updates
                </h3>
                <div className="space-y-2.5">
                  {[...orderData.history].reverse().map((h: any, idx: number) => (
                    <div key={idx} className="flex items-start justify-between gap-4 text-xs">
                      <span className="text-brand-dark font-medium">
                        {h.message || `Status updated to ${h.status}`}
                      </span>
                      <span className="text-gray-500 shrink-0 tabular-nums">
                        {h.timestamp ? new Date(h.timestamp).toLocaleDateString('en-IN') : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-silver-border flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                <ShieldCheck size={14} className="text-brand-emerald" /> Insured Niralisai Delivery
              </span>
              <Link
                href="/jewellery"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald hover:underline"
              >
                Continue Exploring <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
