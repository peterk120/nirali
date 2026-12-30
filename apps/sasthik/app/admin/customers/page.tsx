'use client';

import { useState, useEffect, useMemo } from 'react';
import AdminWrapper from '../AdminWrapper';
import { Users, Search, ExternalLink, Mail, ShoppingBag } from 'lucide-react';
import { getAllOrders } from '@/lib/api';
import { formatDate, formatPrice } from '@nirali-sai/utils';

interface CustomerSummary {
  key: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  ordersCount: number;
  totalSpent: number;
  lastOrderAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await getAllOrders({ limit: 200 });
      if (res.success && res.data?.data) {
        const map = new Map<string, CustomerSummary>();
        for (const ord of res.data.data) {
          const email = (ord.shippingAddress?.email || '').toLowerCase();
          const phone = ord.shippingAddress?.phone || '';
          const key = email || phone || ord.userId;
          const existing = map.get(key);
          const name = `${ord.shippingAddress?.firstName || ''} ${ord.shippingAddress?.lastName || ''}`.trim() || 'Guest Client';
          const city = ord.shippingAddress?.city || '';
          const createdAt = String(ord.createdAt || '');

          if (existing) {
            existing.ordersCount += 1;
            existing.totalSpent += Number(ord.total || 0);
            if (createdAt > existing.lastOrderAt) {
              existing.lastOrderAt = createdAt;
            }
          } else {
            map.set(key, {
              key,
              name,
              email,
              phone,
              city,
              ordersCount: 1,
              totalSpent: Number(ord.total || 0),
              lastOrderAt: createdAt,
            });
          }
        }
        setCustomers(Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent));
      }
      setLoading(false);
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    if (!search.trim()) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-1">
              Clientele &amp; VIP CRM
            </span>
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
              Customer Directory
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              View lifetime spend, order frequency, and reach clients directly on WhatsApp or Email.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search name, phone, city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-silver-border bg-warm-alabaster text-sm focus:outline-none focus:border-brand-emerald"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-gray-600">Loading customer profiles...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-warm-alabaster border border-silver-border">
            <Users size={28} className="mx-auto text-brand-emerald mb-3" />
            <p className="text-sm text-gray-600">No customers match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filtered.map((c) => {
              const digits = c.phone.replace(/\D/g, '');
              const waPhone = digits.length === 10 ? `91${digits}` : digits;
              return (
                <div
                  key={c.key}
                  className="p-5 rounded-2xl bg-warm-alabaster border border-silver-border flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-2xl font-semibold text-brand-dark">
                        {c.name}
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5">
                        {c.phone || 'No phone'} {c.city ? `· ${c.city}` : ''}
                      </p>
                      {c.email && <p className="text-xs text-gray-500 mt-0.5">{c.email}</p>}
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-[11px] uppercase tracking-[0.08em] text-gray-500 block">
                        Lifetime Spend
                      </span>
                      <span className="text-xl font-semibold text-brand-emerald">
                        {formatPrice(c.totalSpent)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-silver-border text-xs">
                    <span className="inline-flex items-center gap-1.5 text-gray-600 tabular-nums">
                      <ShoppingBag size={13} className="text-brand-emerald" />
                      <strong>{c.ordersCount}</strong> order(s) · Last:{' '}
                      {c.lastOrderAt ? formatDate(new Date(c.lastOrderAt)) : '—'}
                    </span>

                    <div className="flex items-center gap-2">
                      {waPhone && (
                        <a
                          href={`https://wa.me/${waPhone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-brand-emerald text-white text-[11px] font-semibold uppercase tracking-wider hover:bg-brand-emerald-dark"
                        >
                          WhatsApp <ExternalLink size={11} />
                        </a>
                      )}
                      {c.email && (
                        <a
                          href={`mailto:${c.email}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-silver-border text-brand-dark text-[11px] font-semibold uppercase tracking-wider hover:border-brand-emerald"
                        >
                          <Mail size={11} /> Email
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminWrapper>
  );
}
