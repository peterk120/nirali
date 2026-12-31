'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle2, CreditCard, Truck, 
  MapPin, ShoppingBag, ChevronRight, 
  ArrowLeft, ShieldCheck, Info
} from 'lucide-react';
import { useCartStore } from '@/lib/stores/cartStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { toast } from 'react-hot-toast';
import {
  createOrder as apiCreateOrder,
  createRazorpayOrder,
  verifyPayment,
  getPublicStoreSettings,
  CourierPartnerConfig,
  PaymentGatewayConfig,
} from '@/lib/api';
import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const steps = ['Details', 'Delivery', 'Payment'];

export default function CheckoutPage() {
  const { items: cartItems, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [couriers, setCouriers] = useState<CourierPartnerConfig[]>([]);
  const [gateways, setGateways] = useState<PaymentGatewayConfig[]>([]);
  const [freeThreshold, setFreeThreshold] = useState(499);
  const [defaultShipping, setDefaultShipping] = useState(99);
  const [selectedCourier, setSelectedCourier] = useState<string>('');
  const [selectedPayment, setSelectedPayment] = useState<string>('cod');
  const [pendingOrder, setPendingOrder] = useState<{
    _id: string;
    orderNumber: string;
    total: number;
    guestAccessToken?: string;
  } | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    getPublicStoreSettings().then((res) => {
      if (res.success && res.data) {
        const activeCouriers = res.data.courierPartners || [];
        const activeGateways = res.data.paymentGateways || [];
        setCouriers(activeCouriers);
        setGateways(activeGateways);
        if (res.data.shippingConfig) {
          setFreeThreshold(res.data.shippingConfig.freeShippingThreshold ?? 499);
          setDefaultShipping(res.data.shippingConfig.defaultShippingCost ?? 99);
        }
        if (activeCouriers.length > 0) {
          setSelectedCourier(activeCouriers[0].name);
        }
        if (activeGateways.length > 0) {
          setSelectedPayment(activeGateways[0].provider);
        }
      }
    });
  }, []);

  const selectedCourierObj = couriers.find((c) => c.name === selectedCourier);
  const subtotal = cartItems.reduce((total, item) => total + (item.price || 0) * item.quantity, 0);
  const discount = 0;
  const baseCourierCost = selectedCourierObj ? selectedCourierObj.baseRate : defaultShipping;
  const shipping = subtotal >= freeThreshold && baseCourierCost === 0 ? 0 : subtotal >= freeThreshold ? baseCourierCost : baseCourierCost || defaultShipping;
  const total = subtotal - discount + shipping;

  const [formData, setFormData] = useState({
    firstName: user?.name?.split(' ')[0] || '',
    lastName: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    area: '',
    pincode: '',
    city: '',
    state: ''
  });

  const nextStep = () => {
    if (step === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.address || !formData.pincode || !formData.state) {
        toast.error('Please fill all required fields');
        return;
      }
    }
    setStep(prev => Math.min(prev + 1, 3));
  };

  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  const [saveAddress, setSaveAddress] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const { token } = useAuthStore();

  useEffect(() => {
    const fetchSavedAddresses = async () => {
      if (!token) return;
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/addresses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
          setSavedAddresses(data.data);
          // Auto-select default address if it exists
          const defaultAddr = data.data.find((a: any) => a.isDefault);
          if (defaultAddr) {
             handleSelectAddress(defaultAddr);
          }
        }
      } catch (error) {
        console.error('Failed to fetch saved addresses', error);
      }
    };
    fetchSavedAddresses();
  }, [token]);

  const handleSelectAddress = (addr: any) => {
    setFormData({
      firstName: addr.firstName,
      lastName: addr.lastName || '',
      email: user?.email || '',
      phone: addr.phone,
      address: addr.street,
      area: addr.area || '',
      pincode: addr.zip,
      city: addr.city,
      state: addr.state || ''
    });
    toast.success('Address autofilled!');
  };

  const openRazorpayModal = async (order: { _id: string; orderNumber: string; total: number; guestAccessToken?: string }) => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded || !window.Razorpay) {
      setPaymentError('Could not load Razorpay checkout. Please check your connection and retry.');
      setLoading(false);
      return;
    }

    const rzpRes = await createRazorpayOrder(order._id, order.guestAccessToken);
    if (!rzpRes.success || !rzpRes.data) {
      const msg = rzpRes.error?.message || rzpRes.message || 'Unable to initialize payment';
      setPaymentError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    const { razorpayOrderId, amount, currency, keyId } = rzpRes.data;
    const rzpKey = keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';

    const options = {
      key: rzpKey,
      amount,
      currency,
      name: 'Niralisai Jewels',
      description: `Order #${order.orderNumber}`,
      order_id: razorpayOrderId,
      prefill: {
        name: `${formData.firstName} ${formData.lastName}`.trim(),
        email: formData.email,
        contact: formData.phone,
      },
      theme: {
        color: '#0B3B2E',
      },
      handler: async (rzpResponse: {
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        setLoading(true);
        setPaymentError(null);
        const verifyRes = await verifyPayment({
          orderId: order._id,
          razorpay_payment_id: rzpResponse.razorpay_payment_id,
          razorpay_signature: rzpResponse.razorpay_signature,
          guestAccessToken: order.guestAccessToken,
        });

        if (verifyRes.success && verifyRes.data?.paymentStatus === 'paid') {
          clearCart();
          toast.success('Payment verified & order confirmed!');
          router.push(
            `/checkout/success?orderId=${verifyRes.data.orderNumber}&total=${verifyRes.data.total ?? order.total}`
          );
        } else {
          const msg = verifyRes.error?.message || verifyRes.message || 'Payment verification failed.';
          setPaymentError(msg);
          toast.error(msg);
          setLoading(false);
        }
      },
      modal: {
        ondismiss: () => {
          setPaymentError('Payment was cancelled before completion. Your order is saved—click Retry Payment to complete.');
          setLoading(false);
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', (resp: any) => {
      const desc = resp?.error?.description || 'Payment failed at gateway. Please try again.';
      setPaymentError(desc);
      toast.error(desc);
      setLoading(false);
    });
    rzp.open();
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    setPaymentError(null);
    try {
      if (selectedPayment !== 'cod' && pendingOrder) {
        await openRazorpayModal(pendingOrder);
        return;
      }

      // Save address if checked
      if (saveAddress && token) {
        await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/auth/addresses`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            street: formData.address,
            area: formData.area,
            city: formData.city,
            state: formData.state,
            zip: formData.pincode,
            phone: formData.phone,
            type: 'Home',
            isDefault: false
          })
        });
      }

      const orderData = {
        items: cartItems.map(item => ({
          productId: item.productId,
          productName: item.name || 'Product',
          productImage: item.image || '',
          quantity: item.quantity,
          unitPrice: item.price || 0,
          totalPrice: (item.price || 0) * item.quantity,
          variantId: null,
          size: item.size || 'Standard',
          color: null
        })),
        subtotal,
        tax: 0,
        shippingCost: shipping,
        discount,
        total,
        paymentMethod: selectedPayment || 'cod',
        courierPartner: selectedCourier || undefined,
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          street: formData.address + ', ' + formData.area,
          city: formData.city,
          state: formData.state,
          country: 'India',
          pincode: formData.pincode,
          phone: formData.phone,
          email: formData.email
        },
        billingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          street: formData.address + ', ' + formData.area,
          city: formData.city,
          state: formData.state,
          country: 'India',
          pincode: formData.pincode,
          phone: formData.phone,
          email: formData.email
        },
        notes: ''
      };

      const response = await apiCreateOrder(orderData);
      if (response.success && response.data) {
        const created = {
          _id: (response.data as any)._id || response.data.id,
          orderNumber: response.data.orderNumber,
          total: response.data.total ?? total,
          guestAccessToken: (response.data as any).guestAccessToken,
        };

        if (selectedPayment === 'cod') {
          clearCart();
          toast.success('Order placed successfully!');
          router.push(`/checkout/success?orderId=${created.orderNumber}&total=${created.total}`);
          return;
        }

        setPendingOrder(created);
        await openRazorpayModal(created);
      } else {
        toast.error(response.message || 'Failed to place order');
        setLoading(false);
      }
    } catch (error: any) {
      toast.error('An error occurred while placing your order');
      console.error(error);
      setLoading(false);
    }
  };

  return (
    <div className="bg-warm-alabaster min-h-screen pb-24">
      {/* Header / Stepper */}
      <div className="bg-warm-alabaster border-b border-champagne-border py-3.5 md:py-5 sticky top-0 z-40">
        <div className="container mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-3 md:gap-6">
           <Link href="/" className="font-heading text-2xl font-semibold text-brand-teal">Niralisai Jewels</Link>
           <div className="flex items-center gap-4 md:gap-10">
              {steps.map((s, i) => (
                <div key={s} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold border transition-colors tabular-nums ${step > i + 1 ? 'bg-brand-teal border-brand-teal text-white' : step === i + 1 ? 'border-brand-teal text-brand-teal' : 'border-champagne-border text-gray-500'}`}>
                    {step > i + 1 ? <CheckCircle2 size={14} /> : i + 1}
                  </div>
                  <span className={`text-xs uppercase tracking-[0.08em] font-semibold hidden sm:block ${step >= i + 1 ? 'text-brand-dark' : 'text-gray-500'}`}>{s}</span>
                  {i < steps.length - 1 && <div className="h-px w-8 md:w-14 bg-champagne-border hidden sm:block" />}
                </div>
              ))}
           </div>
           <div className="hidden md:flex items-center gap-2 text-brand-rose-deep text-xs font-semibold tracking-[0.08em] uppercase">
              <ShieldCheck size={15} /> 100% Secure Checkout
           </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-6 md:py-12">
        <div className="flex flex-col lg:flex-row gap-12 lg:gap-16">
          
          {/* Form Content (65%) */}
          <div className="w-full lg:w-[65%]">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} className="flex flex-col gap-10">
                  <section>
                    <div className="flex justify-between items-center mb-6">
                       <h2 className="font-heading text-3xl font-semibold text-brand-dark">Contact Details</h2>
                       {savedAddresses.length > 0 && (
                         <div className="flex items-center gap-2 text-xs font-semibold text-gray-600 uppercase tracking-[0.08em]">
                            Scroll to select saved 
                            <ChevronRight size={13} className="text-brand-teal" />
                         </div>
                       )}
                    </div>

                    {/* Saved Addresses Selector */}
                    {savedAddresses.length > 0 && (
                      <div className="flex gap-4 overflow-x-auto pb-4 mb-8 no-scrollbar">
                        {savedAddresses.map((addr) => (
                          <div 
                            key={addr._id}
                            onClick={() => handleSelectAddress(addr)}
                            className="min-w-[240px] p-5 border border-champagne-border rounded-2xl bg-brand-cream hover:border-brand-teal transition-colors cursor-pointer group"
                          >
                             <div className="flex justify-between items-start mb-2">
                               <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-brand-rose-deep">{addr.type}</span>
                               {addr.isDefault && <CheckCircle2 size={14} className="text-brand-teal" />}
                             </div>
                             <p className="text-sm font-semibold text-brand-dark mb-1">{addr.firstName} {addr.lastName}</p>
                             <p className="text-xs text-gray-600 line-clamp-1 mb-2">{addr.street}</p>
                             <p className="text-[11px] font-semibold text-brand-teal-dark uppercase tracking-[0.08em]">Select</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <input 
                        type="text" 
                        placeholder="First Name" 
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="text" 
                        placeholder="Last Name" 
                        value={formData.lastName}
                        onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                        className="p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="email" 
                        placeholder="Email Address" 
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="md:col-span-2 p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="tel" 
                        placeholder="Mobile Number" 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="md:col-span-2 p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                    </div>
                  </section>
                  <section>
                    <h2 className="font-heading text-3xl font-semibold text-brand-dark mb-6">Shipping Address</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <input 
                        type="text" 
                        placeholder="Flat No. / Building Name" 
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        className="md:col-span-2 p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="text" 
                        placeholder="Area / Street" 
                        value={formData.area}
                        onChange={(e) => setFormData({...formData, area: e.target.value})}
                        className="md:col-span-2 p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="text" 
                        placeholder="Pincode" 
                        value={formData.pincode}
                        onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                        className="p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="text" 
                        placeholder="City" 
                        value={formData.city}
                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                        className="p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                      <input 
                        type="text" 
                        placeholder="State" 
                        value={formData.state}
                        onChange={(e) => setFormData({...formData, state: e.target.value})}
                        className="p-4 bg-brand-cream border border-champagne-border rounded-xl font-body text-sm text-brand-dark placeholder:text-gray-500 outline-none focus:border-brand-teal transition-colors" 
                      />
                    </div>
                    
                    {/* Save Address Checkbox */}
                    {token && (
                      <div className="mt-6 flex items-center gap-3 cursor-pointer group" onClick={() => setSaveAddress(!saveAddress)}>
                         <div className={`w-5 h-5 rounded border transition-colors flex items-center justify-center ${saveAddress ? 'bg-brand-teal border-brand-teal text-white' : 'border-champagne-border bg-brand-cream'}`}>
                            {saveAddress && <CheckCircle2 size={12} />}
                         </div>
                         <span className="text-xs font-semibold text-gray-600 uppercase tracking-[0.08em] group-hover:text-brand-dark transition-colors">Save this address for future orders</span>
                      </div>
                    )}
                  </section>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                   <h2 className="font-heading text-3xl font-semibold text-brand-dark mb-6 text-left">Choose Delivery Partner</h2>
                   <div className="flex flex-col gap-4">
                      {couriers.length > 0 ? (
                        couriers.map((c) => {
                          const isSelected = selectedCourier === c.name;
                          return (
                            <div
                              key={c.id}
                              onClick={() => setSelectedCourier(c.name)}
                              className={`p-5 border rounded-2xl flex justify-between items-center cursor-pointer transition-colors ${
                                isSelected ? 'border-brand-teal bg-brand-cream' : 'border-champagne-border bg-warm-alabaster'
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <Truck size={20} className={isSelected ? 'text-brand-teal' : 'text-gray-500'} />
                                <div className="text-left">
                                  <p className="text-sm font-semibold text-brand-dark">
                                    {c.name}{' '}
                                    <span className="text-xs font-medium text-brand-teal-dark tabular-nums">
                                      ({c.baseRate === 0 ? 'Complimentary' : `₹${c.baseRate}`})
                                    </span>
                                  </p>
                                  <p className="text-xs text-gray-600">Estimated delivery: {c.estimatedDays}</p>
                                </div>
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 ${isSelected ? 'border-brand-teal border-[6px]' : 'border-champagne-border'}`} />
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-6 border border-brand-teal rounded-2xl bg-brand-cream flex justify-between items-center">
                          <div className="flex items-center gap-4">
                            <Truck size={22} className="text-brand-teal" />
                            <div className="text-left">
                              <p className="text-sm font-semibold text-brand-dark">Complimentary Insured Delivery</p>
                              <p className="text-xs text-gray-600">Delivered within 3–5 business days in velvet keepsake packaging</p>
                            </div>
                          </div>
                          <CheckCircle2 size={22} className="text-brand-teal" />
                        </div>
                      )}
                   </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                   <h2 className="font-heading text-3xl font-semibold text-brand-dark mb-6 text-left">Select Payment Method</h2>
                   <div className="flex flex-col gap-4">
                      {(gateways.length > 0
                        ? gateways
                        : [
                            { id: 'upi', provider: 'upi_manual', label: 'UPI / PhonePe / Google Pay', description: 'Instant UPI payment' },
                            { id: 'razorpay', provider: 'razorpay', label: 'Credit / Debit Card & Netbanking', description: 'Secured checkout' },
                            { id: 'cod', provider: 'cod', label: 'Cash on Delivery (COD)', description: 'Pay on delivery' },
                          ]
                      ).map((g) => {
                        const isSelected = selectedPayment === g.provider;
                        const Icon = g.provider === 'cod' ? Truck : CreditCard;
                        return (
                          <div
                            key={g.id}
                            onClick={() => setSelectedPayment(g.provider)}
                            className={`p-5 border rounded-2xl flex justify-between items-center cursor-pointer transition-colors ${
                              isSelected ? 'border-brand-teal bg-brand-cream' : 'border-champagne-border bg-warm-alabaster'
                            }`}
                          >
                            <div className="flex items-center gap-4 text-left">
                              <Icon size={20} className={isSelected ? 'text-brand-teal' : 'text-gray-500'} />
                              <div>
                                <p className="text-sm font-semibold text-brand-dark">{g.label}</p>
                                {g.description && <p className="text-xs text-gray-600">{g.description}</p>}
                              </div>
                            </div>
                            <div className={`w-5 h-5 rounded-full border-2 ${isSelected ? 'border-brand-teal border-[6px]' : 'border-champagne-border'}`} />
                          </div>
                        );
                      })}
                      
                      <div className="mt-4 bg-rose-light p-5 rounded-2xl border border-rose-medium flex items-start gap-4">
                         <Info size={18} className="text-brand-rose-deep mt-0.5 shrink-0" />
                         <div className="text-left">
                            <p className="text-xs font-semibold text-brand-rose-deep tracking-[0.08em] uppercase mb-1">Member Privilege</p>
                            <p className="text-sm text-gray-700 font-body leading-relaxed tabular-nums">By paying online, you save an additional <span className="font-semibold">₹50</span> on this order.</p>
                         </div>
                      </div>
                   </div>
                </motion.div>
              )}
            </AnimatePresence>

            {step === 3 && paymentError && (
              <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-red-700 font-medium">{paymentError}</p>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="px-5 py-2.5 rounded-full bg-brand-emerald text-white text-xs font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors shrink-0"
                >
                  Retry Payment
                </button>
              </div>
            )}

            <div className="mt-10 flex gap-4">
               {step > 1 && (
                 <button onClick={prevStep} className="px-7 py-4 border border-brand-dark rounded-full font-semibold tracking-[0.08em] uppercase text-xs text-brand-dark hover:bg-brand-dark hover:text-white transition-colors flex items-center gap-2">
                    <ArrowLeft size={15} /> Back
                 </button>
               )}
               <button 
                onClick={() => step === 3 ? handlePlaceOrder() : nextStep()}
                disabled={loading}
                className={`flex-grow bg-brand-teal text-white py-4 rounded-full font-semibold tracking-[0.08em] uppercase text-xs hover:bg-brand-teal-dark transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
               >
                 {loading ? 'Processing...' : step === 3 ? 'Complete Order' : 'Continue to ' + steps[step]}
               </button>
            </div>
          </div>

          {/* Cart Summary (35%) */}
          <div className="w-full lg:w-[35%]">
            <div className="bg-brand-cream border border-champagne-border rounded-2xl p-7 sticky top-32">
               <div className="flex justify-between items-end mb-6 border-b border-champagne-border pb-4 text-left">
                  <h3 className="font-heading text-2xl font-semibold text-brand-dark">Order Summary</h3>
                  <Link href="/cart" className="text-xs text-brand-rose-deep font-semibold uppercase tracking-[0.08em] hover:text-brand-teal transition-colors">Edit Bag</Link>
               </div>
               
               <div className="flex flex-col gap-4 mb-6">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex gap-3.5 items-center text-left">
                       <div className="w-12 h-14 bg-warm-alabaster rounded-lg border border-champagne-border shrink-0 overflow-hidden">
                          {item.image && <img src={item.image} alt={item.name} width={48} height={56} decoding="async" className="w-full h-full object-cover" />}
                       </div>
                       <div className="flex-grow min-w-0">
                          <p className="text-xs font-semibold font-body text-brand-dark truncate">{item.name}</p>
                          <p className="text-[11px] text-gray-600 tabular-nums">Qty: {item.quantity}</p>
                       </div>
                       <span className="text-xs font-semibold text-brand-dark tabular-nums">₹{((item.price || 0) * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
               </div>

               <div className="flex flex-col gap-3.5 text-xs font-body text-gray-600 border-t border-champagne-border pt-5 tabular-nums">
                  <div className="flex justify-between">
                     <span>Bag Total</span>
                     <span>₹{subtotal.toLocaleString()}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-brand-rose-deep font-semibold">
                       <span>Discount</span>
                       <span>- ₹{discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                     <span>Insured Delivery</span>
                     <span className={shipping === 0 ? "text-emerald-700 font-semibold uppercase text-[11px] tracking-[0.08em]" : ""}>
                        {shipping === 0 ? "COMPLIMENTARY" : `₹${shipping.toLocaleString()}`}
                     </span>
                  </div>
                  <div className="flex justify-between border-t border-champagne-border pt-4 mt-1">
                     <div>
                       <span className="text-lg font-heading font-semibold text-brand-dark block">Total to Pay</span>
                       <span className="text-[11px] text-gray-500">Inclusive of all taxes</span>
                     </div>
                     <span className="text-xl font-semibold text-brand-dark tabular-nums">₹{total.toLocaleString()}</span>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
