'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/authStore';
import { MapPin, Plus, Trash2, Home, Briefcase, Map, ArrowLeft, CheckCircle2, Loader2, X, Save } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function AddressesPage() {
  const { token } = useAuthStore();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    street: '',
    area: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
    type: 'Home',
    isDefault: false,
  });

  const fetchAddresses = async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setAddresses(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch addresses', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, [token]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/addresses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Address added successfully');
        setShowAddModal(false);
        setAddresses(data.data);
        setFormData({
          firstName: '',
          lastName: '',
          street: '',
          area: '',
          city: '',
          state: '',
          zip: '',
          phone: '',
          type: 'Home',
          isDefault: false,
        });
      } else {
        toast.error(data.message || 'Failed to add address');
      }
    } catch {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/addresses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        toast.success('Address removed');
        setAddresses(data.data);
      }
    } catch {
      toast.error('Failed to delete address');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] bg-warm-alabaster flex flex-col items-center justify-center p-6">
        <Loader2 className="w-8 h-8 text-brand-emerald animate-spin mb-4" />
        <p className="text-xs uppercase tracking-[0.08em] text-brand-silver-deep font-semibold">
          Loading saved destinations...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-alabaster pb-20 font-body">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 md:pt-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-brand-emerald transition-colors mb-8"
        >
          <ArrowLeft size={15} /> Back to Collection
        </Link>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-5 mb-10 pb-6 border-b border-silver-border">
          <div>
            <span className="text-[11px] uppercase tracking-[0.14em] text-brand-silver-deep font-semibold block mb-1.5">
              Delivery Destinations
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-semibold text-brand-dark">
              Saved Addresses
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="bg-brand-emerald text-white px-6 py-3 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors flex items-center gap-2"
          >
            <Plus size={16} /> Add New Address
          </button>
        </div>

        {addresses.length === 0 ? (
          <div className="bg-brand-cream rounded-2xl p-10 sm:p-14 text-center border border-silver-border max-w-2xl mx-auto">
            <div className="w-16 h-16 bg-warm-alabaster border border-silver-border rounded-full flex items-center justify-center mx-auto mb-6">
              <Map size={28} className="text-brand-emerald" />
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-semibold text-brand-dark mb-2">
              No Saved Addresses
            </h3>
            <p className="text-sm text-brand-silver-deep font-body mb-8 max-w-md mx-auto leading-relaxed">
              Save your shipping details for a faster, seamless checkout experience on your future jewellery orders.
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="bg-brand-emerald text-white px-8 py-3.5 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-emerald-dark transition-colors"
            >
              Add First Address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`bg-brand-cream rounded-2xl p-6 sm:p-7 border transition-colors duration-300 relative ${
                  addr.isDefault ? 'border-brand-emerald' : 'border-silver-border hover:border-brand-silver'
                }`}
              >
                {addr.isDefault && (
                  <div className="absolute top-6 right-6 flex items-center gap-1.5 text-brand-emerald text-[11px] font-semibold uppercase tracking-[0.08em]">
                    <CheckCircle2 size={13} /> Default
                  </div>
                )}

                <div className="flex items-center gap-3.5 mb-5">
                  <div className="bg-warm-alabaster border border-silver-border w-11 h-11 rounded-xl flex items-center justify-center text-brand-emerald">
                    {addr.type === 'Home' ? <Home size={19} /> : addr.type === 'Work' ? <Briefcase size={19} /> : <MapPin size={19} />}
                  </div>
                  <div>
                    <h3 className="font-heading text-xl font-semibold text-brand-dark">{addr.type}</h3>
                    <p className="text-[11px] uppercase tracking-[0.08em] text-brand-silver-deep font-semibold tabular-nums">
                      {addr.zip}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <p className="text-sm font-semibold text-brand-dark">
                    {addr.firstName} {addr.lastName}
                  </p>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {addr.street}
                    {addr.area ? `, ${addr.area}` : ''}, {addr.city}, {addr.state}
                  </p>
                  <p className="text-xs text-brand-emerald font-semibold tabular-nums">{addr.phone}</p>
                </div>

                <div className="flex items-center gap-5 pt-4 border-t border-silver-border">
                  <button
                    type="button"
                    onClick={() => handleDelete(addr._id)}
                    className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.08em] font-semibold text-brand-silver-deep hover:text-red-600 transition-colors"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Address Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/50 backdrop-blur-xs">
            <div className="bg-warm-alabaster w-full max-w-xl rounded-2xl overflow-hidden border border-silver-border max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-5 border-b border-silver-border flex justify-between items-center bg-brand-cream">
                <h2 className="font-heading text-2xl font-semibold text-brand-dark">Add New Address</h2>
                <button
                  type="button"
                  aria-label="Close address modal"
                  onClick={() => setShowAddModal(false)}
                  className="w-9 h-9 rounded-full border border-silver-border bg-warm-alabaster flex items-center justify-center text-gray-600 hover:text-brand-dark transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAddAddress} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="First Name"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Last Name"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Flat No. / Building Name"
                  required
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                />
                <input
                  type="text"
                  placeholder="Area / Street"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="City"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Pincode"
                    required
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none tabular-nums"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-3.5 bg-brand-cream border border-silver-border rounded-xl text-sm text-brand-dark focus:border-brand-emerald outline-none tabular-nums"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'Home' })}
                    className={`py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.08em] border transition-colors ${
                      formData.type === 'Home'
                        ? 'bg-brand-emerald text-white border-brand-emerald'
                        : 'bg-brand-cream border-silver-border text-brand-silver-deep'
                    }`}
                  >
                    Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'Work' })}
                    className={`py-3 rounded-xl text-xs font-semibold uppercase tracking-[0.08em] border transition-colors ${
                      formData.type === 'Work'
                        ? 'bg-brand-emerald text-white border-brand-emerald'
                        : 'bg-brand-cream border-silver-border text-brand-silver-deep'
                    }`}
                  >
                    Work
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full mt-2 py-4 rounded-full bg-brand-emerald text-white font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-emerald-dark transition-colors flex items-center justify-center gap-2"
                >
                  <Save size={16} /> Confirm &amp; Save Address
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
