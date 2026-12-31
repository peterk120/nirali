'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Bell,
  ShoppingBag,
  RotateCcw,
  CreditCard,
  AlertTriangle,
  CheckCheck,
  X,
} from 'lucide-react';
import fetcher from '@/lib/api';
import toast from 'react-hot-toast';

export interface AdminAlert {
  id: string;
  type: 'order' | 'return' | 'payment' | 'stock';
  severity: 'urgent' | 'warning' | 'info';
  title: string;
  subtitle: string;
  href: string;
  createdAt: string;
}

export interface AdminAlertCounts {
  orders: number;
  returns: number;
  payments: number;
  lowStock: number;
  total: number;
}

export default function AdminNotificationCenter({
  onCountsChange,
}: {
  onCountsChange?: (counts: AdminAlertCounts) => void;
}) {
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<AdminAlert[]>([]);
  const [counts, setCounts] = useState<AdminAlertCounts>({
    orders: 0,
    returns: 0,
    payments: 0,
    lowStock: 0,
    total: 0,
  });
  const [activeTab, setActiveTab] = useState<'all' | 'order' | 'return' | 'payment' | 'stock'>('all');
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const knownIdsRef = useRef<Set<string> | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sasthik_admin_seen_alerts') || '[]');
      if (Array.isArray(saved)) setSeenIds(saved);
    } catch {
      setSeenIds([]);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadAlerts = async () => {
      try {
        const res = await fetcher<{ alerts: AdminAlert[]; counts: AdminAlertCounts }>('/admin/alerts');
        if (!active || !res.success || !res.data) return;

        const nextAlerts = res.data.alerts || [];
        const nextCounts = res.data.counts || { orders: 0, returns: 0, payments: 0, lowStock: 0, total: 0 };

        // Toast only on newly arriving live alerts after initial load
        if (knownIdsRef.current !== null) {
          const newlyArrived = nextAlerts.filter((a) => !knownIdsRef.current!.has(a.id));
          newlyArrived.slice(0, 2).forEach((alert) => {
            if (alert.type === 'order') {
              toast.success(`${alert.title} — ${alert.subtitle}`, { duration: 5000 });
            } else if (alert.type === 'return' || alert.type === 'payment') {
              toast.error(`${alert.title} — ${alert.subtitle}`, { duration: 5000 });
            }
          });
        }

        knownIdsRef.current = new Set(nextAlerts.map((a) => a.id));
        setAlerts(nextAlerts);
        setCounts(nextCounts);
        onCountsChange?.(nextCounts);
      } catch {
        // Silent background poll failure
      }
    };

    loadAlerts();
    const interval = setInterval(loadAlerts, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [onCountsChange]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const unreadCount = alerts.filter((a) => !seenIds.includes(a.id)).length;

  const markAllRead = () => {
    const allIds = alerts.map((a) => a.id);
    setSeenIds(allIds);
    try {
      localStorage.setItem('sasthik_admin_seen_alerts', JSON.stringify(allIds.slice(0, 100)));
    } catch {
      // ignore storage errors
    }
  };

  const filteredAlerts =
    activeTab === 'all' ? alerts : alerts.filter((a) => a.type === activeTab);

  const getIcon = (type: AdminAlert['type']) => {
    switch (type) {
      case 'order':
        return <ShoppingBag size={15} className="text-brand-emerald" />;
      case 'return':
        return <RotateCcw size={15} className="text-amber-700" />;
      case 'payment':
        return <CreditCard size={15} className="text-red-600" />;
      case 'stock':
        return <AlertTriangle size={15} className="text-amber-700" />;
    }
  };

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open live store alerts"
        className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-silver-border bg-warm-alabaster text-xs font-semibold text-brand-dark hover:border-brand-emerald transition-colors"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
        <Bell size={15} className="text-brand-emerald" />
        <span className="hidden sm:inline">Live Alerts</span>
        {unreadCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-brand-emerald text-white text-[10px] font-bold tabular-nums leading-none">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[92vw] sm:w-[400px] bg-warm-alabaster border border-silver-border rounded-2xl shadow-xl z-[90] overflow-hidden">
          <div className="px-4 py-3.5 bg-brand-cream border-b border-silver-border flex items-center justify-between">
            <div>
              <p className="font-heading text-lg font-semibold text-brand-dark">Live Store Alerts</p>
              <p className="text-[11px] text-brand-silver-deep tabular-nums">
                {counts.orders} new orders · {counts.returns} returns · {counts.lowStock} low stock
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-emerald hover:underline"
                >
                  <CheckCheck size={13} /> Mark read
                </button>
              )}
              <button
                type="button"
                aria-label="Close alerts"
                onClick={() => setOpen(false)}
                className="p-1 text-gray-500 hover:text-brand-dark"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-3 py-2 border-b border-silver-border flex gap-1.5 overflow-x-auto no-scrollbar bg-warm-alabaster">
            {(
              [
                { id: 'all', label: `All (${counts.total})` },
                { id: 'order', label: `Orders (${counts.orders})` },
                { id: 'return', label: `Returns (${counts.returns})` },
                { id: 'payment', label: `Payments (${counts.payments})` },
                { id: 'stock', label: `Stock (${counts.lowStock})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? 'bg-brand-emerald text-white'
                    : 'bg-brand-cream text-brand-dark hover:bg-emerald-light'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Alert List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-silver-border">
            {filteredAlerts.length === 0 ? (
              <div className="py-10 text-center text-xs text-brand-silver-deep">
                All caught up! No active alerts in this category.
              </div>
            ) : (
              filteredAlerts.map((alert) => {
                const isUnread = !seenIds.includes(alert.id);
                return (
                  <Link
                    key={alert.id}
                    href={alert.href as any}
                    onClick={() => {
                      if (isUnread) {
                        const updated = [...seenIds, alert.id];
                        setSeenIds(updated);
                        localStorage.setItem('sasthik_admin_seen_alerts', JSON.stringify(updated.slice(0, 100)));
                      }
                      setOpen(false);
                    }}
                    className={`flex items-start gap-3 px-4 py-3 hover:bg-brand-cream/70 transition-colors ${
                      isUnread ? 'bg-emerald-light/30' : ''
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-brand-cream border border-silver-border flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(alert.type)}
                    </div>
                    <div className="flex-grow min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-brand-dark truncate">{alert.title}</p>
                        {isUnread && <span className="w-2 h-2 rounded-full bg-brand-emerald shrink-0" />}
                      </div>
                      <p className="text-[11px] text-gray-600 truncate mt-0.5">{alert.subtitle}</p>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
