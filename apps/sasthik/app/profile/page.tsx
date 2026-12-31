'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/authStore';
import { User, Phone, Mail, Save, ArrowLeft, Loader2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function ProfilePage() {
  const { user, token, checkAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/me`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success('Profile updated successfully');
        await checkAuth();
      } else {
        toast.error(data.message || 'Failed to update profile');
      }
    } catch {
      toast.error('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[60vh] bg-warm-alabaster flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-brand-emerald animate-spin mb-4" />
        <p className="text-xs uppercase tracking-[0.08em] text-brand-silver-deep font-semibold">
          Loading your profile...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-warm-alabaster py-8 md:py-12">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-6"
        >
          <ArrowLeft size={15} /> Back to Collection
        </Link>

        <div className="bg-brand-cream rounded-2xl overflow-hidden border border-silver-border">
          <div className="bg-brand-emerald p-6 sm:p-8 text-white border-b border-silver-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.14em] text-emerald-medium font-semibold block mb-1">
                Personal Information
              </span>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold">My Profile</h1>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.08em]">
              <Link href="/orders" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                My Orders
              </Link>
              <Link href="/addresses" className="px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                Addresses
              </Link>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 bg-warm-alabaster">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep" size={16} />
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-brand-cream border border-silver-border rounded-xl py-3.5 pl-10 pr-4 font-body text-sm text-brand-dark focus:bg-warm-alabaster focus:border-brand-emerald outline-none transition-colors"
                    placeholder="Enter your name"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5 opacity-75">
                <label className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold block">
                  Email Address (Primary)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep" size={16} />
                  <input
                    type="email"
                    value={formData.email}
                    disabled
                    className="w-full bg-brand-cream border border-silver-border rounded-xl py-3.5 pl-10 pr-4 font-body text-sm text-brand-dark cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold block">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-silver-deep" size={16} />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-brand-cream border border-silver-border rounded-xl py-3.5 pl-10 pr-4 font-body text-sm text-brand-dark focus:bg-warm-alabaster focus:border-brand-emerald outline-none transition-colors tabular-nums"
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-silver-border flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
