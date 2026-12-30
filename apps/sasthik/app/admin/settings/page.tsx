'use client';

import { useState, useEffect } from 'react';
import AdminWrapper from '../AdminWrapper';
import {
  Truck,
  CreditCard,
  Settings as SettingsIcon,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  Globe,
  Sparkles,
} from 'lucide-react';
import {
  getAdminStoreSettings,
  updateAdminStoreSettings,
  CourierPartnerConfig,
  PaymentGatewayConfig,
  FestiveThemeConfig,
  FestiveThemeId,
} from '@/lib/api';
import toast from 'react-hot-toast';

const FESTIVE_PRESETS: Array<{
  id: FestiveThemeId;
  title: string;
  badge: string;
  desc: string;
}> = [
  { id: 'none', title: 'Standard Luxury', badge: 'Default', desc: 'Clean, year-round Royal Emerald & Warm Alabaster look with no falling motifs.' },
  { id: 'diwali', title: 'Diwali & Deepavali', badge: '🪔✨', desc: 'Warm golden diya & sparkle embers drifting gently across the storefront.' },
  { id: 'new_year', title: 'New Year Celebration', badge: '★✦', desc: 'Silver & champagne starburst shimmer for New Year collections.' },
  { id: 'pongal', title: 'Pongal & Sankranti', badge: '☀️🌼', desc: 'Harvest sunburst & marigold petals with festive announcement greeting.' },
  { id: 'valentines', title: 'Valentine’s & Gifting', badge: '♥♡', desc: 'Delicate rose-silver floating hearts for romantic gifting campaigns.' },
  { id: 'akshaya_tritiya', title: 'Akshaya Tritiya', badge: '🪙✨', desc: 'Auspicious golden coin & sparkle motif for gold-plated festive drops.' },
  { id: 'navratri', title: 'Navratri & Dussehra', badge: '🌼🦚', desc: 'Vibrant marigold & peacock-inspired festive shimmer.' },
  { id: 'wedding', title: 'Royal Wedding Season', badge: '🌸💐', desc: 'Romantic floral petal drift tailored for bridal & trousseau launches.' },
  { id: 'christmas', title: 'Christmas & Holiday', badge: '❄✦', desc: 'Crisp winter snowflakes & emerald-silver holiday twinkle.' },
];

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'couriers' | 'payments' | 'shipping' | 'festive'>('couriers');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [couriers, setCouriers] = useState<CourierPartnerConfig[]>([]);
  const [gateways, setGateways] = useState<PaymentGatewayConfig[]>([]);
  const [shippingConfig, setShippingConfig] = useState({
    freeShippingThreshold: 499,
    defaultShippingCost: 99,
  });
  const [festiveTheme, setFestiveTheme] = useState<FestiveThemeConfig>({
    activeTheme: 'none',
    customBannerText: '',
    intensity: 'subtle',
  });

  const [newCourier, setNewCourier] = useState({
    name: '',
    code: '',
    trackingUrlTemplate: '',
    baseRate: 0,
    estimatedDays: '3-5 business days',
  });

  const [newGateway, setNewGateway] = useState<{
    name: string;
    provider: PaymentGatewayConfig['provider'];
    label: string;
    publicKey: string;
    description: string;
  }>({
    name: '',
    provider: 'razorpay',
    label: '',
    publicKey: '',
    description: '',
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const res = await getAdminStoreSettings();
      if (res.success && res.data) {
        setCouriers(res.data.courierPartners || []);
        setGateways(res.data.paymentGateways || []);
        if (res.data.shippingConfig) {
          setShippingConfig(res.data.shippingConfig);
        }
        if (res.data.festiveTheme) {
          setFestiveTheme(res.data.festiveTheme);
        }
      } else {
        toast.error(res.error?.message || 'Failed to load store settings');
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSaveAll = async () => {
    setSaving(true);
    try {
      const res = await updateAdminStoreSettings({
        courierPartners: couriers,
        paymentGateways: gateways,
        shippingConfig,
        festiveTheme,
      });
      if (res.success) {
        toast.success('Courier, Payment & Festive settings saved!');
        window.dispatchEvent(new CustomEvent('festive-theme-updated'));
      } else {
        toast.error(res.error?.message || 'Failed to save settings');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddCourier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourier.name.trim()) {
      toast.error('Enter a courier partner name');
      return;
    }
    const id = newCourier.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setCouriers((prev) => [
      ...prev,
      {
        id: `${id}-${Date.now()}`,
        name: newCourier.name.trim(),
        code: (newCourier.code || newCourier.name).trim().toUpperCase(),
        trackingUrlTemplate: newCourier.trackingUrlTemplate.trim(),
        baseRate: Number(newCourier.baseRate) || 0,
        estimatedDays: newCourier.estimatedDays.trim() || '3-5 business days',
        isActive: true,
      },
    ]);
    setNewCourier({
      name: '',
      code: '',
      trackingUrlTemplate: '',
      baseRate: 0,
      estimatedDays: '3-5 business days',
    });
    toast.success('Courier added — click Save Changes to publish');
  };

  const handleAddGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGateway.name.trim() || !newGateway.label.trim()) {
      toast.error('Enter gateway name and checkout label');
      return;
    }
    const id = newGateway.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setGateways((prev) => [
      ...prev,
      {
        id: `${id}-${Date.now()}`,
        name: newGateway.name.trim(),
        provider: newGateway.provider,
        label: newGateway.label.trim(),
        publicKey: newGateway.publicKey.trim(),
        description: newGateway.description.trim(),
        isActive: true,
        minOrderAmount: 0,
        maxOrderAmount: 200000,
      },
    ]);
    setNewGateway({
      name: '',
      provider: 'razorpay',
      label: '',
      publicKey: '',
      description: '',
    });
    toast.success('Payment method added — click Save Changes to publish');
  };

  return (
    <AdminWrapper>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep block mb-1">
              SaaS Operations
            </span>
            <h1 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
              Couriers &amp; Payment Gateways
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Enable delivery partners and checkout payment methods directly from your backoffice.
            </p>
          </div>

          <button
            onClick={handleSaveAll}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 bg-brand-emerald text-white px-6 py-3 rounded-full text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors disabled:opacity-50 self-start sm:self-auto"
          >
            <Save size={15} /> {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 border-b border-silver-border pb-4">
          {[
            { id: 'couriers', label: 'Courier Partners', icon: Truck },
            { id: 'payments', label: 'Payment Gateways', icon: CreditCard },
            { id: 'shipping', label: 'Shipping Rules', icon: SettingsIcon },
            { id: 'festive', label: 'Festive Themes', icon: Sparkles },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] border transition-colors ${
                  active
                    ? 'bg-brand-emerald text-white border-brand-emerald'
                    : 'bg-warm-alabaster text-brand-dark border-silver-border hover:border-brand-emerald'
                }`}
              >
                <tab.icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-20 text-center text-sm text-gray-600">Loading store settings...</div>
        ) : (
          <>
            {/* TAB 1: COURIER PARTNERS */}
            {activeTab === 'couriers' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {couriers.map((c, idx) => (
                    <div
                      key={c.id}
                      className={`p-5 rounded-2xl border transition-colors ${
                        c.isActive
                          ? 'bg-warm-alabaster border-silver-border'
                          : 'bg-brand-cream/60 border-silver-border opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading text-xl font-semibold text-brand-dark">
                              {c.name}
                            </h3>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-light text-brand-emerald">
                              {c.code}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-0.5">{c.estimatedDays}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setCouriers((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, isActive: !item.isActive } : item
                                )
                              )
                            }
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                              c.isActive
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Disabled'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCouriers((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label={`Remove ${c.name}`}
                            className="p-1.5 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                            Tracking URL Template (use {'{awb}'})
                          </label>
                          <input
                            type="text"
                            value={c.trackingUrlTemplate}
                            onChange={(e) =>
                              setCouriers((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, trackingUrlTemplate: e.target.value } : item
                                )
                              )
                            }
                            className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs text-brand-dark focus:outline-none focus:border-brand-emerald"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                              Base Rate (₹)
                            </label>
                            <input
                              type="number"
                              value={c.baseRate}
                              onChange={(e) =>
                                setCouriers((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, baseRate: Number(e.target.value) } : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs text-brand-dark tabular-nums focus:outline-none focus:border-brand-emerald"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                              Estimated Days
                            </label>
                            <input
                              type="text"
                              value={c.estimatedDays}
                              onChange={(e) =>
                                setCouriers((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, estimatedDays: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs text-brand-dark focus:outline-none focus:border-brand-emerald"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Courier Form */}
                <form
                  onSubmit={handleAddCourier}
                  className="p-6 rounded-2xl bg-brand-cream border border-silver-border space-y-4"
                >
                  <h3 className="font-heading text-2xl font-semibold text-brand-dark flex items-center gap-2">
                    <Plus size={18} className="text-brand-emerald" /> Add New Courier Partner
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input
                      type="text"
                      placeholder="Partner Name (e.g. Shiprocket)"
                      value={newCourier.name}
                      onChange={(e) => setNewCourier({ ...newCourier, name: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Code (e.g. SHIPROCKET)"
                      value={newCourier.code}
                      onChange={(e) => setNewCourier({ ...newCourier, code: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Base Rate ₹"
                      value={newCourier.baseRate}
                      onChange={(e) =>
                        setNewCourier({ ...newCourier, baseRate: Number(e.target.value) })
                      }
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm tabular-nums"
                    />
                    <input
                      type="text"
                      placeholder="ETA (e.g. 2-4 days)"
                      value={newCourier.estimatedDays}
                      onChange={(e) =>
                        setNewCourier({ ...newCourier, estimatedDays: e.target.value })
                      }
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input
                      type="text"
                      placeholder="Tracking URL Template (e.g. https://shiprocket.co/tracking/{awb})"
                      value={newCourier.trackingUrlTemplate}
                      onChange={(e) =>
                        setNewCourier({ ...newCourier, trackingUrlTemplate: e.target.value })
                      }
                      className="flex-grow px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald transition-colors"
                    >
                      Add Partner
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: PAYMENT GATEWAYS */}
            {activeTab === 'payments' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {gateways.map((g, idx) => (
                    <div
                      key={g.id}
                      className={`p-5 rounded-2xl border transition-colors ${
                        g.isActive
                          ? 'bg-warm-alabaster border-silver-border'
                          : 'bg-brand-cream/60 border-silver-border opacity-75'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading text-xl font-semibold text-brand-dark">
                              {g.name}
                            </h3>
                            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-silver-light text-brand-silver-deep">
                              {g.provider}
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 mt-0.5">{g.label}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setGateways((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, isActive: !item.isActive } : item
                                )
                              )
                            }
                            className={`px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                              g.isActive
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-gray-100 text-gray-600 border border-gray-200'
                            }`}
                          >
                            {g.isActive ? 'Enabled' : 'Disabled'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setGateways((prev) => prev.filter((_, i) => i !== idx))}
                            aria-label={`Remove ${g.name}`}
                            className="p-1.5 text-gray-400 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                            Checkout Display Label
                          </label>
                          <input
                            type="text"
                            value={g.label}
                            onChange={(e) =>
                              setGateways((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, label: e.target.value } : item
                                )
                              )
                            }
                            className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs text-brand-dark focus:outline-none focus:border-brand-emerald"
                          />
                        </div>
                        {g.provider !== 'cod' && (
                          <div>
                            <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                              Public Key ID / Merchant ID (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. rzp_live_xxxxxxxx"
                              value={g.publicKey || ''}
                              onChange={(e) =>
                                setGateways((prev) =>
                                  prev.map((item, i) =>
                                    i === idx ? { ...item, publicKey: e.target.value } : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs text-brand-dark focus:outline-none focus:border-brand-emerald"
                            />
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                              Min Order (₹)
                            </label>
                            <input
                              type="number"
                              value={g.minOrderAmount}
                              onChange={(e) =>
                                setGateways((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, minOrderAmount: Number(e.target.value) }
                                      : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] uppercase tracking-[0.08em] font-semibold text-gray-600 block mb-1">
                              Max Order (₹)
                            </label>
                            <input
                              type="number"
                              value={g.maxOrderAmount}
                              onChange={(e) =>
                                setGateways((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, maxOrderAmount: Number(e.target.value) }
                                      : item
                                  )
                                )
                              }
                              className="w-full px-3 py-2 rounded-lg border border-silver-border bg-brand-cream text-xs tabular-nums"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Payment Gateway Form */}
                <form
                  onSubmit={handleAddGateway}
                  className="p-6 rounded-2xl bg-brand-cream border border-silver-border space-y-4"
                >
                  <h3 className="font-heading text-2xl font-semibold text-brand-dark flex items-center gap-2">
                    <Plus size={18} className="text-brand-emerald" /> Add Payment Gateway
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input
                      type="text"
                      placeholder="Gateway Name (e.g. Cashfree PG)"
                      value={newGateway.name}
                      onChange={(e) => setNewGateway({ ...newGateway, name: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                    <select
                      value={newGateway.provider}
                      onChange={(e) =>
                        setNewGateway({
                          ...newGateway,
                          provider: e.target.value as PaymentGatewayConfig['provider'],
                        })
                      }
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    >
                      <option value="razorpay">Razorpay</option>
                      <option value="cashfree">Cashfree</option>
                      <option value="phonepe">PhonePe PG</option>
                      <option value="upi_manual">UPI / QR</option>
                      <option value="card">Card</option>
                      <option value="cod">Cash on Delivery</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Checkout Label (e.g. Pay via Cashfree)"
                      value={newGateway.label}
                      onChange={(e) => setNewGateway({ ...newGateway, label: e.target.value })}
                      className="px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <input
                      type="text"
                      placeholder="Public Key ID (optional)"
                      value={newGateway.publicKey}
                      onChange={(e) => setNewGateway({ ...newGateway, publicKey: e.target.value })}
                      className="flex-grow px-4 py-2.5 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                    <button
                      type="submit"
                      className="px-6 py-2.5 rounded-full bg-brand-dark text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald transition-colors"
                    >
                      Add Gateway
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 3: SHIPPING RULES */}
            {activeTab === 'shipping' && (
              <div className="max-w-xl p-6 rounded-2xl bg-warm-alabaster border border-silver-border space-y-5">
                <div className="flex items-center gap-2 text-brand-emerald font-semibold text-xs uppercase tracking-[0.08em]">
                  <Globe size={15} /> Storefront Shipping Rules
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-600 block mb-2">
                    Complimentary Free Shipping Threshold (₹)
                  </label>
                  <input
                    type="number"
                    value={shippingConfig.freeShippingThreshold}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-silver-border bg-brand-cream text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-600 block mb-2">
                    Default Standard Shipping Fee Below Threshold (₹)
                  </label>
                  <input
                    type="number"
                    value={shippingConfig.defaultShippingCost}
                    onChange={(e) =>
                      setShippingConfig({
                        ...shippingConfig,
                        defaultShippingCost: Number(e.target.value),
                      })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-silver-border bg-brand-cream text-sm tabular-nums"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <CheckCircle2 size={15} className="shrink-0" />
                  <span>
                    Changes apply to Cart Drawer free-shipping progress bar and Checkout totals once saved.
                  </span>
                </div>
              </div>
            )}

            {/* TAB 4: FESTIVE THEMES & ANIMATIONS */}
            {activeTab === 'festive' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {FESTIVE_PRESETS.map((preset) => {
                    const isSelected = festiveTheme.activeTheme === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          setFestiveTheme((prev) => ({ ...prev, activeTheme: preset.id }))
                        }
                        className={`text-left p-5 rounded-2xl border transition-colors ${
                          isSelected
                            ? 'bg-emerald-light border-brand-emerald ring-2 ring-brand-emerald/20'
                            : 'bg-warm-alabaster border-silver-border hover:border-brand-emerald'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h3 className="font-heading text-xl font-semibold text-brand-dark">
                            {preset.title}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-brand-cream border border-silver-border text-xs font-semibold">
                            {preset.badge}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">{preset.desc}</p>
                        <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-emerald">
                          {isSelected ? '✓ Active Theme' : 'Click to Select'}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="max-w-2xl p-6 rounded-2xl bg-brand-cream border border-silver-border space-y-4">
                  <h3 className="font-heading text-2xl font-semibold text-brand-dark">
                    Festive Banner &amp; Animation Intensity
                  </h3>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-600 block mb-1.5">
                      Custom Announcement Bar Greeting (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Leave empty to use default greeting for the selected festival"
                      value={festiveTheme.customBannerText || ''}
                      onChange={(e) =>
                        setFestiveTheme((prev) => ({ ...prev, customBannerText: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl border border-silver-border bg-warm-alabaster text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-600 block mb-2">
                      Particle Density
                    </label>
                    <div className="flex gap-3">
                      {(['subtle', 'festive'] as const).map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() =>
                            setFestiveTheme((prev) => ({ ...prev, intensity: level }))
                          }
                          className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-[0.08em] border ${
                            festiveTheme.intensity === level
                              ? 'bg-brand-emerald text-white border-brand-emerald'
                              : 'bg-warm-alabaster text-brand-dark border-silver-border'
                          }`}
                        >
                          {level === 'subtle' ? 'Subtle (6 motifs)' : 'Festive (12 motifs)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminWrapper>
  );
}
