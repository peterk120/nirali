'use client';

import { useState, useEffect, useMemo } from 'react';
import AdminWrapper from '../AdminWrapper';
import { BarChart3, TrendingUp, CreditCard, ShoppingBag, Package } from 'lucide-react';
import { getAllOrders } from '@/lib/api';
import { Order } from '@nirali-sai/types';
import { formatPrice } from '@nirali-sai/utils';

export default function AdminAnalyticsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllOrders({ limit: 200 }).then((res) => {
      if (res.success && res.data?.data) {
        setOrders(res.data.data);
      }
      setLoading(false);
    });
  }, []);

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const aov = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;
    const codCount = orders.filter((o) => o.paymentMethod === 'cod').length;
    const onlineCount = orders.length - codCount;
    const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

    const productCounts = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of validOrders) {
      for (const item of o.items) {
        const key = item.productName;
        const curr = productCounts.get(key) || { name: key, qty: 0, revenue: 0 };
        curr.qty += item.quantity;
        curr.revenue += Number(item.totalPrice || 0);
        productCounts.set(key, curr);
      }
    }
    const topProducts = Array.from(productCounts.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const statusCounts: Record<string, number> = {};
    for (const o of orders) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    }

    return {
      totalOrders: orders.length,
      totalRevenue,
      aov,
      codCount,
      onlineCount,
      deliveredCount,
      topProducts,
      statusCounts,
    };
  }, [orders]);

  const onlinePct =
    metrics.totalOrders > 0 ? Math.round((metrics.onlineCount / metrics.totalOrders) * 100) : 0;

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-1">
            Executive Insights
          </span>
          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
            Sales &amp; Payment Analytics
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Real-time breakdown of revenue, payment mix, and top-performing jewellery pieces.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-600">Calculating analytics...</div>
        ) : (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Gross Revenue', value: formatPrice(metrics.totalRevenue), icon: TrendingUp },
                { label: 'Average Order Value', value: formatPrice(metrics.aov), icon: BarChart3 },
                { label: 'Total Orders', value: metrics.totalOrders.toString(), icon: ShoppingBag },
                { label: 'Delivered Orders', value: metrics.deliveredCount.toString(), icon: Package },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-6 rounded-2xl bg-warm-alabaster border border-silver-border"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs uppercase tracking-[0.08em] font-semibold text-gray-600">
                      {kpi.label}
                    </span>
                    <kpi.icon size={18} className="text-brand-emerald" />
                  </div>
                  <p className="font-heading text-3xl font-semibold text-brand-dark tabular-nums">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Payment Split & Status Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-warm-alabaster border border-silver-border space-y-4">
                <h2 className="font-heading text-2xl font-semibold text-brand-dark flex items-center gap-2">
                  <CreditCard size={18} className="text-brand-emerald" /> Online vs. COD Payment Mix
                </h2>
                <div className="w-full h-3 rounded-full bg-brand-cream overflow-hidden border border-silver-border">
                  <div
                    className="h-full bg-brand-emerald"
                    style={{ width: `${onlinePct}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs font-medium text-gray-700 tabular-nums">
                  <span>Online / UPI / Card: {metrics.onlineCount} ({onlinePct}%)</span>
                  <span>Cash on Delivery: {metrics.codCount} ({100 - onlinePct}%)</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-warm-alabaster border border-silver-border space-y-4">
                <h2 className="font-heading text-2xl font-semibold text-brand-dark">
                  Order Status Distribution
                </h2>
                <div className="flex flex-wrap gap-2.5">
                  {Object.entries(metrics.statusCounts).map(([status, count]) => (
                    <span
                      key={status}
                      className="px-3.5 py-1.5 rounded-full bg-brand-cream border border-silver-border text-xs font-semibold text-brand-dark uppercase tracking-wider tabular-nums"
                    >
                      {status.replace(/_/g, ' ')}: {count}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Top Selling Products */}
            <div className="p-6 rounded-2xl bg-warm-alabaster border border-silver-border">
              <h2 className="font-heading text-2xl font-semibold text-brand-dark mb-5">
                Top-Selling Jewellery Pieces
              </h2>
              {metrics.topProducts.length === 0 ? (
                <p className="text-sm text-gray-600">No sales recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {metrics.topProducts.map((p, idx) => (
                    <div
                      key={p.name}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-brand-cream border border-silver-border"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-brand-emerald text-white text-xs font-semibold flex items-center justify-center tabular-nums">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-brand-dark">{p.name}</p>
                          <p className="text-xs text-gray-600 tabular-nums">{p.qty} units sold</p>
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-brand-emerald tabular-nums">
                        {formatPrice(p.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminWrapper>
  );
}
