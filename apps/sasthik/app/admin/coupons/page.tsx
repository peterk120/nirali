'use client';

import { useState, useEffect } from 'react';
import AdminWrapper from '../AdminWrapper';
import { Tag, Plus, Trash2 } from 'lucide-react';
import {
  getAdminCoupons,
  createAdminCoupon,
  toggleAdminCoupon,
  deleteAdminCoupon,
  CouponConfig,
} from '@/lib/api';
import toast from 'react-hot-toast';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'flat',
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscount: 0,
    expiresAt: '',
  });

  const loadCoupons = async () => {
    setLoading(true);
    const res = await getAdminCoupons();
    if (res.success && res.data) {
      setCoupons(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) {
      toast.error('Enter a coupon code');
      return;
    }
    setCreating(true);
    try {
      const res = await createAdminCoupon({
        ...form,
        code: form.code.trim().toUpperCase(),
        expiresAt: form.expiresAt || undefined,
      });
      if (res.success && res.data) {
        toast.success(`Coupon ${res.data.code} created!`);
        setCoupons((prev) => [res.data!, ...prev]);
        setForm({
          code: '',
          description: '',
          discountType: 'percentage',
          discountValue: 10,
          minOrderAmount: 499,
          maxDiscount: 0,
          expiresAt: '',
        });
      } else {
        toast.error(res.error?.message || 'Failed to create coupon');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (id: string) => {
    const res = await toggleAdminCoupon(id);
    if (res.success && res.data) {
      setCoupons((prev) => prev.map((c) => (c._id === id ? res.data! : c)));
      toast.success('Coupon status updated');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this coupon?')) return;
    const res = await deleteAdminCoupon(id);
    if (res.success) {
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      toast.success('Coupon deleted');
    }
  };

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-1">
            Promotions &amp; Privileges
          </span>
          <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
            Coupons &amp; Promo Codes
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Create percentage or flat ₹ discount codes for your storefront checkout.
          </p>
        </div>

        {/* Create Coupon Form */}
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-2xl bg-brand-cream border border-silver-border mb-10 space-y-4"
        >
          <h2 className="font-heading text-2xl font-semibold text-brand-dark flex items-center gap-2">
            <Plus size={18} className="text-brand-emerald" /> Create New Promo Code
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                Code
              </label>
              <input
                type="text"
                placeholder="e.g. SPARKLE10"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm uppercase"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                Discount Type
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value as any })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                Discount Value
              </label>
              <input
                type="number"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                Min Order (₹)
              </label>
              <input
                type="number"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm tabular-nums"
              />
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              type="text"
              placeholder="Short note (e.g. Festive Bridal Privilege)"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="flex-grow px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
            />
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
            />
            <button
              type="submit"
              disabled={creating}
              className="px-7 py-2.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors disabled:opacity-50"
            >
              {creating ? 'Creating...' : 'Create Coupon'}
            </button>
          </div>
        </form>

        {/* Coupons List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-gray-600">Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-warm-alabaster border border-silver-border">
            <Tag size={28} className="mx-auto text-brand-emerald mb-3" />
            <p className="text-sm text-gray-600">No coupons created yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {coupons.map((c) => (
              <div
                key={c._id}
                className="p-5 rounded-2xl bg-warm-alabaster border border-silver-border flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-heading text-2xl font-semibold text-brand-dark tracking-wider">
                      {c.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-emerald-light text-brand-emerald text-xs font-semibold tabular-nums">
                      {c.discountType === 'percentage'
                        ? `${c.discountValue}% OFF`
                        : `₹${c.discountValue} OFF`}
                    </span>
                  </div>
                  {c.description && <p className="text-xs text-gray-600 mt-1">{c.description}</p>}
                  <p className="text-xs text-gray-600 mt-2 tabular-nums">
                    Min Order: ₹{c.minOrderAmount.toLocaleString()} · Used: {c.usedCount} times
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(c._id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border ${
                      c.isActive
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-gray-100 text-gray-600 border-gray-200'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={() => handleDelete(c._id)}
                    aria-label={`Delete ${c.code}`}
                    className="p-1.5 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminWrapper>
  );
}
