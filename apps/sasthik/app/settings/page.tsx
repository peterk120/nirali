'use client';

import { useState } from 'react';
import { Lock, Bell, ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);

  const [settings, setSettings] = useState({
    orderUpdates: true,
    newsletter: false,
    offers: true,
    securityAlerts: true,
  });

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Preferences saved');
    }, 600);
  };

  return (
    <div className="min-h-screen bg-warm-alabaster pb-20 font-body">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-8"
        >
          <ArrowLeft size={15} /> Back to Collection
        </Link>

        <div className="mb-10 pb-6 border-b border-silver-border">
          <span className="text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-semibold block mb-1.5">
            Preferences &amp; Security
          </span>
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-brand-dark">
            Account Settings
          </h1>
        </div>

        <div className="space-y-6">
          {/* Security */}
          <div className="bg-brand-cream rounded-2xl border border-silver-border overflow-hidden">
            <div className="p-6 border-b border-silver-border flex items-center gap-3.5">
              <div className="p-2.5 bg-warm-alabaster border border-silver-border rounded-xl text-brand-emerald">
                <Lock size={18} />
              </div>
              <h2 className="font-heading text-2xl font-semibold text-brand-dark">Security</h2>
            </div>

            <div className="p-6 bg-warm-alabaster space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-brand-dark mb-0.5">Password</p>
                  <p className="text-xs text-brand-silver-deep">Keep your member account protected with a strong password.</p>
                </div>
                <Link
                  href="/profile"
                  className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-emerald border border-brand-emerald/30 px-5 py-2.5 rounded-full hover:bg-emerald-light transition-colors self-start sm:self-auto"
                >
                  Manage Profile
                </Link>
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-brand-cream rounded-2xl border border-silver-border overflow-hidden">
            <div className="p-6 border-b border-silver-border flex items-center gap-3.5">
              <div className="p-2.5 bg-warm-alabaster border border-silver-border rounded-xl text-brand-emerald">
                <Bell size={18} />
              </div>
              <h2 className="font-heading text-2xl font-semibold text-brand-dark">Notifications</h2>
            </div>

            <div className="p-6 bg-warm-alabaster divide-y divide-silver-border">
              {[
                { id: 'orderUpdates', label: 'Order Status Updates', desc: 'Receive live dispatch and delivery tracking notifications.' },
                { id: 'newsletter', label: 'Atelier Journal', desc: 'Editorial stories and upcoming heirloom collection launches.' },
                { id: 'offers', label: 'Private Previews', desc: 'Early access to festive edits and member privileges.' },
                { id: 'securityAlerts', label: 'Security Alerts', desc: 'Notifications about sign-ins and account changes.' },
              ].map((item) => (
                <div key={item.id} className="py-5 first:pt-0 last:pb-0 flex items-center justify-between gap-6">
                  <div className="max-w-md">
                    <p className="text-sm font-semibold text-brand-dark mb-0.5">{item.label}</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[item.id as keyof typeof settings]}
                    aria-label={item.label}
                    onClick={() => handleToggle(item.id as keyof typeof settings)}
                    className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                      settings[item.id as keyof typeof settings] ? 'bg-brand-emerald' : 'bg-silver-medium'
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 rounded-full bg-warm-alabaster transition-all ${
                        settings[item.id as keyof typeof settings] ? 'left-7' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors flex items-center gap-2.5 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
