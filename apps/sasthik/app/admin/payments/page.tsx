'use client';

import { useState, useEffect, useMemo } from 'react';
import AdminWrapper from '../AdminWrapper';
import {
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Calendar,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { getAllOrders } from '@/lib/api';
import { formatDate, formatPrice } from '@nirali-sai/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

type DatePreset = 'all' | 'today' | '7d' | '30d' | 'custom';

export default function AdminPaymentsPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [datePreset, setDatePreset] = useState<DatePreset>('all');
  const [filters, setFilters] = useState({
    paymentStatus: '',
    paymentMethod: '',
    startDate: '',
    endDate: '',
    search: '',
  });

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await getAllOrders({
        limit: 100,
        paymentStatus: filters.paymentStatus || undefined,
        paymentMethod: filters.paymentMethod || undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        search: filters.search || undefined,
      });
      if (response.success && response.data) {
        setOrders(response.data.data || []);
      } else {
        toast.error(response.error?.message || 'Failed to load payment transactions');
      }
    } catch {
      toast.error('Error loading payment transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [filters.paymentStatus, filters.paymentMethod, filters.startDate, filters.endDate]);

  const applyDatePreset = (preset: Exclude<DatePreset, 'custom'>) => {
    setDatePreset(preset);
    const today = new Date();
    const toStr = today.toISOString().split('T')[0];

    if (preset === 'all') {
      setFilters((prev) => ({ ...prev, startDate: '', endDate: '' }));
      return;
    }
    if (preset === 'today') {
      setFilters((prev) => ({ ...prev, startDate: toStr, endDate: toStr }));
      return;
    }
    const days = preset === '7d' ? 6 : 29;
    const fromDate = new Date(today);
    fromDate.setDate(today.getDate() - days);
    setFilters((prev) => ({
      ...prev,
      startDate: fromDate.toISOString().split('T')[0],
      endDate: toStr,
    }));
  };

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.paymentStatus === 'paid');
    const pending = orders.filter((o) => o.paymentStatus === 'pending' || o.paymentStatus === 'processing');
    const failed = orders.filter((o) => o.paymentStatus === 'failed');
    const totalCollected = paid.reduce((sum, o) => sum + Number(o.total || 0), 0);
    return {
      totalCollected,
      paidCount: paid.length,
      pendingCount: pending.length,
      failedCount: failed.length,
    };
  }, [orders]);

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-silver-deep block mb-1">
              Gateway Monitoring
            </span>
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
              Payments &amp; Razorpay Transactions
            </h1>
          </div>
          <button
            type="button"
            onClick={fetchPayments}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-xs font-semibold uppercase tracking-[0.08em] text-brand-dark hover:border-brand-emerald transition-colors self-start sm:self-auto"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-brand-cream border border-silver-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Total Collected
              </span>
              <CreditCard size={16} className="text-brand-emerald" />
            </div>
            <p className="font-heading text-2xl sm:text-3xl font-semibold text-brand-dark tabular-nums">
              {formatPrice(stats.totalCollected)}
            </p>
          </div>

          <div className="bg-brand-cream border border-silver-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Paid Orders
              </span>
              <CheckCircle size={16} className="text-emerald-700" />
            </div>
            <p className="font-heading text-2xl sm:text-3xl font-semibold text-emerald-700 tabular-nums">
              {stats.paidCount}
            </p>
          </div>

          <div className="bg-brand-cream border border-silver-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Pending
              </span>
              <Clock size={16} className="text-amber-700" />
            </div>
            <p className="font-heading text-2xl sm:text-3xl font-semibold text-amber-700 tabular-nums">
              {stats.pendingCount}
            </p>
          </div>

          <div className="bg-brand-cream border border-silver-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Failed
              </span>
              <XCircle size={16} className="text-red-700" />
            </div>
            <p className="font-heading text-2xl sm:text-3xl font-semibold text-red-700 tabular-nums">
              {stats.failedCount}
            </p>
          </div>
        </div>

        {/* Date & Gateway Filters */}
        <div className="bg-brand-cream border border-silver-border rounded-2xl p-5 mb-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep mr-1 flex items-center gap-1.5">
                <Calendar size={13} /> Date:
              </span>
              {(
                [
                  { id: 'all', label: 'All Time' },
                  { id: 'today', label: 'Today' },
                  { id: '7d', label: 'Last 7 Days' },
                  { id: '30d', label: 'Last 30 Days' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyDatePreset(p.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    datePreset === p.id
                      ? 'bg-brand-emerald text-white border-brand-emerald'
                      : 'bg-warm-alabaster text-brand-dark border-silver-border hover:border-brand-emerald'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                aria-label="Start date"
                value={filters.startDate}
                onChange={(e) => {
                  setDatePreset('custom');
                  setFilters((prev) => ({ ...prev, startDate: e.target.value }));
                }}
                className="px-3 py-1.5 rounded-xl border border-silver-border bg-warm-alabaster text-xs text-brand-dark"
              />
              <span className="text-xs text-gray-500">to</span>
              <input
                type="date"
                aria-label="End date"
                value={filters.endDate}
                onChange={(e) => {
                  setDatePreset('custom');
                  setFilters((prev) => ({ ...prev, endDate: e.target.value }));
                }}
                className="px-3 py-1.5 rounded-xl border border-silver-border bg-warm-alabaster text-xs text-brand-dark"
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between pt-3 border-t border-silver-border">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchPayments();
              }}
              className="relative flex-grow max-w-md"
            >
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep" />
              <input
                type="text"
                placeholder="Search Order #, pay_..., order_..., or Phone..."
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-xs text-brand-dark focus:outline-none focus:border-brand-emerald"
              />
            </form>

            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Payment status filter"
                value={filters.paymentStatus}
                onChange={(e) => setFilters((prev) => ({ ...prev, paymentStatus: e.target.value }))}
                className="px-3.5 py-2 rounded-xl border border-silver-border bg-warm-alabaster text-xs font-semibold text-brand-dark"
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>

              <select
                aria-label="Payment method filter"
                value={filters.paymentMethod}
                onChange={(e) => setFilters((prev) => ({ ...prev, paymentMethod: e.target.value }))}
                className="px-3.5 py-2 rounded-xl border border-silver-border bg-warm-alabaster text-xs font-semibold text-brand-dark"
              >
                <option value="">All Gateways</option>
                <option value="razorpay">Razorpay</option>
                <option value="upi_manual">UPI</option>
                <option value="cod">COD</option>
                <option value="card">Card</option>
              </select>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-cream border-b border-silver-border text-[11px] font-bold uppercase tracking-[0.08em] text-brand-silver-deep">
                  <th className="px-5 py-4">Order</th>
                  <th className="px-5 py-4">Customer</th>
                  <th className="px-5 py-4">Gateway</th>
                  <th className="px-5 py-4">Razorpay Payment ID</th>
                  <th className="px-5 py-4">Razorpay Order ID</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Amount</th>
                  <th className="px-5 py-4 text-center">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-silver-border text-xs">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-brand-silver-deep">
                      Loading transactions...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-brand-silver-deep">
                      No payment transactions match these filters.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id || order.id} className="hover:bg-brand-cream/60 transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-brand-dark tabular-nums">#{order.orderNumber}</p>
                        <p className="text-[11px] text-gray-500 tabular-nums">
                          {formatDate(new Date(order.createdAt))}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="font-medium text-brand-dark">
                          {order.shippingAddress?.firstName} {order.shippingAddress?.lastName}
                        </p>
                        <p className="text-[11px] text-gray-500 tabular-nums">{order.shippingAddress?.phone}</p>
                      </td>
                      <td className="px-5 py-4 uppercase font-semibold text-brand-silver-deep">
                        {order.paymentMethod}
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-brand-dark">
                        {order.razorpayPaymentId || order.paymentDetails?.transactionId || '—'}
                      </td>
                      <td className="px-5 py-4 font-mono text-[11px] text-gray-600">
                        {order.razorpayOrderId || '—'}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.08em] ${
                            order.paymentStatus === 'paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : order.paymentStatus === 'failed'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right font-semibold text-brand-dark tabular-nums">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <Link
                          href={`/admin/orders/${order._id || order.id}` as any}
                          className="inline-flex items-center gap-1 text-brand-emerald font-semibold hover:underline"
                        >
                          View <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminWrapper>
  );
}
