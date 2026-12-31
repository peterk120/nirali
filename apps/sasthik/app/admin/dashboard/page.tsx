'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { verifyToken, UserJwtPayload } from '@/lib/auth';
import AdminWrapper from '../AdminWrapper';
import {
  Package,
  TrendingUp,
  ShoppingBag,
  Plus,
  CreditCard,
  RotateCcw,
  AlertTriangle,
  ArrowRight,
  Clock,
  Users,
} from 'lucide-react';

interface DashboardStats {
  products: number;
  lowStockCount?: number;
  orders: number;
  pendingOrders?: number;
  returnRequests?: number;
  revenue: number;
  todayRevenue?: number;
  todayOrders?: number;
  avgOrderValue?: number;
  subscribers: number;
}

interface RevenuePoint {
  date: string;
  revenue: number;
  orders: number;
}

export default function AdminDashboard() {
  const [user, setUser] = useState<UserJwtPayload | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    products: 0,
    lowStockCount: 0,
    orders: 0,
    pendingOrders: 0,
    returnRequests: 0,
    revenue: 0,
    todayRevenue: 0,
    todayOrders: 0,
    avgOrderValue: 0,
    subscribers: 0,
  });
  const [revenueSeries, setRevenueSeries] = useState<RevenuePoint[]>([]);
  const [paymentBreakdown, setPaymentBreakdown] = useState({ online: 0, cod: 0 });
  const [lowStockProducts, setLowStockProducts] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      verifyToken(token).then(setUser).catch(() => {});

      fetch(`${baseUrl}/admin/dashboard-stats?brand=sashti`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data) {
            setStats(result.data.stats);
            setRevenueSeries(result.data.revenueSeries || []);
            setPaymentBreakdown(result.data.paymentBreakdown || { online: 0, cod: 0 });
            setLowStockProducts(result.data.lowStockProducts || []);
            setRecentOrders(result.data.recentOrders || []);
          }
        })
        .catch((err) => console.error('Failed to fetch dashboard stats:', err))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [baseUrl]);

  if (loading) {
    return (
      <AdminWrapper>
        <div className="p-8 flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-emerald" />
        </div>
      </AdminWrapper>
    );
  }

  const maxRev = Math.max(1, ...revenueSeries.map((d) => d.revenue));
  const totalPay = paymentBreakdown.online + paymentBreakdown.cod;
  const onlinePct = totalPay > 0 ? Math.round((paymentBreakdown.online / totalPay) * 100) : 0;

  return (
    <AdminWrapper>
      <div className="p-5 sm:p-8 lg:p-10 max-w-[1500px] mx-auto space-y-8">
        {/* Top Command Header & Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-silver-border">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-silver-deep block mb-1">
              Store Command Center
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark">
              Niralisai Overview
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/admin/products/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors"
            >
              <Plus size={14} /> Add Product
            </Link>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-silver-border bg-warm-alabaster text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald transition-colors"
            >
              <ShoppingBag size={14} /> Orders
            </Link>
            {user?.role === 'admin' && (
              <Link
                href="/admin/payments"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-silver-border bg-warm-alabaster text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald transition-colors"
              >
                <CreditCard size={14} /> Razorpay Monitor
              </Link>
            )}
            <Link
              href="/admin/returns"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-silver-border bg-warm-alabaster text-brand-dark text-xs font-semibold uppercase tracking-[0.08em] hover:border-brand-emerald transition-colors"
            >
              <RotateCcw size={14} /> Returns
            </Link>
          </div>
        </div>

        {/* Primary KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {user?.role === 'admin' ? (
            <div className="bg-brand-emerald text-white rounded-2xl p-6 border border-brand-emerald flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-medium">
                  Net Revenue
                </span>
                <TrendingUp size={18} className="text-brand-silver" />
              </div>
              <p className="font-heading text-3xl sm:text-4xl font-semibold tabular-nums">
                ₹{Number(stats.revenue || 0).toLocaleString('en-IN')}
              </p>
              <p className="mt-2 text-xs text-white/80 tabular-nums">
                Today: <strong>₹{Number(stats.todayRevenue || 0).toLocaleString('en-IN')}</strong> · AOV: ₹
                {Number(stats.avgOrderValue || 0).toLocaleString('en-IN')}
              </p>
            </div>
          ) : (
            <div className="bg-brand-cream rounded-2xl p-6 border border-silver-border flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                  Catalogue
                </span>
                <Package size={18} className="text-brand-emerald" />
              </div>
              <p className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark tabular-nums">
                {stats.products}
              </p>
              <p className="mt-2 text-xs text-brand-silver-deep">Active jewellery SKUs</p>
            </div>
          )}

          <Link
            href="/admin/orders"
            className="bg-brand-cream rounded-2xl p-6 border border-silver-border hover:border-brand-emerald transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Total Orders
              </span>
              <ShoppingBag size={18} className="text-brand-emerald" />
            </div>
            <p className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark tabular-nums">
              {stats.orders}
            </p>
            <p className="mt-2 text-xs text-brand-silver-deep tabular-nums">
              Today: <strong>{stats.todayOrders || 0}</strong> ·{' '}
              <span className="text-amber-700 font-semibold">{stats.pendingOrders || 0} to dispatch</span>
            </p>
          </Link>

          <Link
            href="/admin/returns"
            className="bg-brand-cream rounded-2xl p-6 border border-silver-border hover:border-brand-emerald transition-colors flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Returns &amp; Stock Alerts
              </span>
              <AlertTriangle size={18} className="text-amber-700" />
            </div>
            <p className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark tabular-nums">
              {(stats.returnRequests || 0) + (stats.lowStockCount || 0)}
            </p>
            <p className="mt-2 text-xs text-brand-silver-deep tabular-nums">
              {stats.returnRequests || 0} return(s) · {stats.lowStockCount || 0} low stock
            </p>
          </Link>

          <div className="bg-brand-cream rounded-2xl p-6 border border-silver-border flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-silver-deep">
                Catalogue &amp; Audience
              </span>
              <Users size={18} className="text-brand-emerald" />
            </div>
            <p className="font-heading text-3xl sm:text-4xl font-semibold text-brand-dark tabular-nums">
              {stats.products}
            </p>
            <p className="mt-2 text-xs text-brand-silver-deep tabular-nums">
              Products · <strong>{stats.subscribers}</strong> subscribers
            </p>
          </div>
        </div>

        {/* 7-Day Revenue Trend + Payment Mix */}
        {user?.role === 'admin' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-warm-alabaster border border-silver-border rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-brand-dark">
                    7-Day Revenue Trend
                  </h2>
                  <p className="text-xs text-brand-silver-deep">Daily gross sales excluding cancelled/refunded</p>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-2 sm:gap-4 items-end h-44 pt-4">
                {revenueSeries.map((pt) => {
                  const pct = Math.max(8, Math.round((pt.revenue / maxRev) * 100));
                  return (
                    <div key={pt.date} className="flex flex-col items-center h-full justify-end gap-2 group">
                      <span className="text-[10px] font-semibold text-brand-dark tabular-nums opacity-80 group-hover:opacity-100">
                        {pt.revenue > 0 ? `₹${pt.revenue.toLocaleString('en-IN')}` : '₹0'}
                      </span>
                      <div className="w-full max-w-[44px] bg-brand-cream rounded-t-lg h-28 flex items-end overflow-hidden border border-silver-border">
                        <div
                          className="w-full bg-brand-emerald rounded-t-lg transition-all duration-500"
                          style={{ height: `${pt.revenue > 0 ? pct : 4}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-brand-silver-deep uppercase tracking-wider">
                        {pt.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-warm-alabaster border border-silver-border rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-heading text-2xl font-semibold text-brand-dark mb-1">
                  7-Day Payment Mix
                </h2>
                <p className="text-xs text-brand-silver-deep mb-6">
                  Razorpay / UPI vs Cash on Delivery
                </p>

                <div className="space-y-5">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5 tabular-nums">
                      <span className="text-brand-dark">Online (Razorpay / UPI)</span>
                      <span className="text-brand-emerald">{onlinePct}% ({paymentBreakdown.online})</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-brand-cream overflow-hidden">
                      <div className="h-full bg-brand-emerald rounded-full" style={{ width: `${onlinePct}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1.5 tabular-nums">
                      <span className="text-brand-dark">Cash on Delivery</span>
                      <span className="text-brand-silver-deep">
                        {totalPay > 0 ? 100 - onlinePct : 0}% ({paymentBreakdown.cod})
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-brand-cream overflow-hidden">
                      <div
                        className="h-full bg-brand-silver rounded-full"
                        style={{ width: `${totalPay > 0 ? 100 - onlinePct : 0}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <Link
                href="/admin/payments"
                className="mt-6 inline-flex items-center justify-between px-4 py-3 rounded-xl bg-brand-cream border border-silver-border text-xs font-semibold uppercase tracking-[0.08em] text-brand-dark hover:border-brand-emerald transition-colors"
              >
                Open Razorpay Monitor <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}

        {/* Recent Orders & Low Stock Watchlist */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-silver-border flex items-center justify-between">
              <h3 className="font-heading text-2xl font-semibold text-brand-dark">Recent Orders</h3>
              <Link
                href="/admin/orders"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald hover:underline flex items-center gap-1"
              >
                View All <ArrowRight size={13} />
              </Link>
            </div>
            <div className="divide-y divide-silver-border">
              {recentOrders.length > 0 ? (
                recentOrders.map((o) => (
                  <Link
                    key={o._id}
                    href={`/admin/orders/${o._id}` as any}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-brand-cream/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-brand-dark tabular-nums">
                        #{o.orderNumber}
                      </p>
                      <p className="text-xs text-brand-silver-deep truncate">
                        {o.shippingAddress?.firstName || 'Customer'} ·{' '}
                        {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold text-brand-dark tabular-nums">
                        ₹{Number(o.total || 0).toLocaleString('en-IN')}
                      </p>
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-emerald">
                        {String(o.status).replace(/_/g, ' ')} · {o.paymentStatus}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="p-6 text-sm text-brand-silver-deep">No orders yet.</p>
              )}
            </div>
          </div>

          {/* Low Stock Watchlist */}
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-silver-border flex items-center justify-between">
              <h3 className="font-heading text-2xl font-semibold text-brand-dark">Low Stock Watchlist</h3>
              <Link
                href="/admin/products"
                className="text-xs font-semibold uppercase tracking-[0.08em] text-brand-emerald hover:underline flex items-center gap-1"
              >
                All Products <ArrowRight size={13} />
              </Link>
            </div>
            <div className="divide-y divide-silver-border">
              {lowStockProducts.length > 0 ? (
                lowStockProducts.map((p) => (
                  <Link
                    key={p._id}
                    href={`/admin/products/edit/${p._id}` as any}
                    className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-brand-cream/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-brand-dark truncate">{p.name}</p>
                      <p className="text-xs text-brand-silver-deep tabular-nums">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.08em] tabular-nums shrink-0 ${
                        Number(p.stock) <= 0
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {Number(p.stock) <= 0 ? 'Out of Stock' : `${p.stock} left`}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="p-6 text-sm text-emerald-700 font-medium">
                  All products have healthy stock levels (&gt; 5 units).
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Staff Performance */}
        {user?.role === 'admin' && (
          <div className="bg-warm-alabaster border border-silver-border rounded-2xl overflow-hidden">
            <div className="px-6 py-4 bg-brand-cream border-b border-silver-border">
              <h3 className="font-heading text-2xl font-semibold text-brand-dark">Staff Performance</h3>
            </div>
            <div className="overflow-x-auto p-6">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[11px] font-bold text-brand-silver-deep uppercase tracking-[0.08em] border-b border-silver-border">
                    <th className="pb-3">Staff Member</th>
                    <th className="pb-3">Products Added</th>
                    <th className="pb-3">Orders Handled</th>
                    <th className="pb-3 text-right">Last Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-silver-border">
                  <PerformanceList baseUrl={baseUrl} token={localStorage.getItem('token')} />
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminWrapper>
  );
}

function PerformanceList({ baseUrl, token }: { baseUrl: string; token: string | null }) {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch(`${baseUrl}/admin/staff-performance`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((res) => {
        if (res.success) setData(res.data || []);
      })
      .catch((err) => console.error('Failed to fetch performance:', err))
      .finally(() => setLoading(false));
  }, [baseUrl, token]);

  if (loading) {
    return (
      <tr>
        <td colSpan={4} className="py-4 text-center text-xs text-brand-silver-deep">
          Loading staff metrics...
        </td>
      </tr>
    );
  }
  if (data.length === 0) {
    return (
      <tr>
        <td colSpan={4} className="py-4 text-center text-xs text-brand-silver-deep">
          No staff activity recorded yet.
        </td>
      </tr>
    );
  }

  return (
    <>
      {data.map((staff) => (
        <tr key={staff._id} className="text-sm">
          <td className="py-3.5">
            <p className="font-semibold text-brand-dark">{staff.name}</p>
            <p className="text-xs text-brand-silver-deep">{staff.email}</p>
          </td>
          <td className="py-3.5">
            <span className="px-2.5 py-1 rounded-full bg-emerald-light text-brand-emerald text-xs font-semibold tabular-nums">
              {staff.productsCount} products
            </span>
          </td>
          <td className="py-3.5">
            <span className="px-2.5 py-1 rounded-full bg-brand-cream border border-silver-border text-brand-dark text-xs font-semibold tabular-nums">
              {staff.ordersCount} orders
            </span>
          </td>
          <td className="py-3.5 text-right text-xs text-brand-silver-deep tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock size={12} />
              {staff.lastActiveAt ? new Date(staff.lastActiveAt).toLocaleDateString('en-IN') : 'Never'}
            </span>
          </td>
        </tr>
      ))}
    </>
  );
}
