'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import AdminWrapper from '../AdminWrapper';
import { RotateCcw, Eye, CheckCircle2, CreditCard } from 'lucide-react';
import { getAllOrders, updateOrderStatus, refundOrderPayment } from '@/lib/api';
import { Order } from '@nirali-sai/types';
import { formatDate, formatPrice } from '@nirali-sai/utils';
import toast from 'react-hot-toast';

export default function AdminReturnsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'returned' | 'refund_initiated' | 'refunded' | 'cancelled'>('returned');

  const fetchReturns = async () => {
    setLoading(true);
    const res = await getAllOrders({ status: filterStatus, limit: 50 });
    if (res.success && res.data) {
      setOrders(res.data.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchReturns();
  }, [filterStatus]);

  const handleTransition = async (orderId: string, nextStatus: string) => {
    const res = await updateOrderStatus(orderId, {
      status: nextStatus,
      message: `Updated return/refund status to ${nextStatus}`,
    });
    if (res.success) {
      toast.success(`Marked as ${nextStatus.replace(/_/g, ' ')}`);
      fetchReturns();
    } else {
      toast.error(res.error?.message || 'Update failed');
    }
  };

  const handleConfirmAndRefund = async (order: any) => {
    const orderId = order._id || order.id;
    const isOnlinePaid = Boolean(order.razorpayPaymentId && order.paymentStatus === 'paid');
    const res = await refundOrderPayment(orderId);
    if (res.success) {
      toast.success(
        isOnlinePaid
          ? `Refunded ₹${order.total} to customer's original payment method via Razorpay!`
          : `Marked ₹${order.total} refunded (COD / manual payout).`
      );
      fetchReturns();
    } else {
      toast.error(res.error?.message || res.message || 'Refund failed');
    }
  };

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-1">
            Post-Purchase Desk
          </span>
          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
            Returns &amp; Refunds
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Process 7-day return requests, initiate refunds, and track cancelled orders.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {[
            { id: 'returned', label: 'Returned' },
            { id: 'refund_initiated', label: 'Refund Initiated' },
            { id: 'refunded', label: 'Refunded' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => {
            const active = filterStatus === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setFilterStatus(tab.id as any)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] border transition-colors ${
                  active
                    ? 'bg-brand-emerald text-white border-brand-emerald'
                    : 'bg-warm-alabaster text-brand-dark border-silver-border hover:border-brand-emerald'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-600">Loading records...</div>
        ) : orders.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-warm-alabaster border border-silver-border">
            <RotateCcw size={28} className="mx-auto text-brand-emerald mb-3" />
            <p className="text-sm text-gray-600">
              No orders currently in <strong>{filterStatus.replace(/_/g, ' ')}</strong>.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="p-5 rounded-2xl bg-warm-alabaster border border-silver-border flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-heading text-xl font-semibold text-brand-dark">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-gray-600">
                      {formatDate(new Date(order.createdAt))}
                    </span>
                  </div>
                  <p className="text-sm text-brand-dark mt-1">
                    {order.shippingAddress?.firstName} {order.shippingAddress?.lastName} ·{' '}
                    <span className="text-gray-600">{order.shippingAddress?.phone}</span>
                  </p>
                  <p className="text-xs text-gray-600 mt-1 tabular-nums">
                    {order.items.length} item(s) · Total: <strong>{formatPrice(order.total)}</strong> · Method:{' '}
                    <span className="uppercase font-semibold">{order.paymentMethod}</span> ({order.paymentStatus})
                  </p>
                  {(order as any).returnDetails?.reason && (
                    <p className="text-xs text-brand-emerald mt-1">
                      Return Reason: <strong>{(order as any).returnDetails.reason}</strong>
                      {(order as any).returnDetails.note ? ` — ${(order as any).returnDetails.note}` : ''}
                    </p>
                  )}
                  {(order as any).returnDetails?.razorpayRefundId && (
                    <p className="text-[11px] font-mono text-emerald-700 mt-1">
                      Razorpay Refund ID: {(order as any).returnDetails.razorpayRefundId}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {(filterStatus === 'returned' || filterStatus === 'refund_initiated') && (
                    <button
                      onClick={() => handleConfirmAndRefund(order)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors"
                    >
                      <CreditCard size={14} /> Confirm Received &amp; Refund
                    </button>
                  )}
                  {filterStatus === 'returned' && (
                    <button
                      onClick={() => handleTransition(order.id, 'refund_initiated')}
                      className="px-4 py-2 rounded-full border border-brand-emerald text-brand-emerald text-xs font-semibold uppercase tracking-[0.08em] hover:bg-emerald-light transition-colors"
                    >
                      Mark Inspecting
                    </button>
                  )}
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-brand-dark text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-dark hover:text-white transition-colors"
                  >
                    <Eye size={14} /> View Order
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminWrapper>
  );
}
