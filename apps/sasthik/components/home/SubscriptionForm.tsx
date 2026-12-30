'use client';

import { useState } from 'react';
import { Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function SubscriptionForm() {
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async () => {
    if (!email) return;
    setIsSubscribing(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/subscribers/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (data.success) {
        toast.success(data.message || 'Successfully subscribed!');
        setEmail('');
      } else {
        toast.error(data.message || 'Failed to subscribe');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <div className="w-full max-w-lg flex flex-col sm:flex-row gap-3">
      <div className="flex-grow flex items-center bg-white rounded-full px-5 py-3.5 shadow-sm">
        <Mail size={18} className="text-brand-teal mr-3 shrink-0" />
        <input 
          type="email" 
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-transparent border-none text-brand-dark placeholder:text-gray-500 focus:outline-none focus:ring-0 w-full text-sm font-body"
        />
      </div>
      <button 
        onClick={handleSubscribe}
        disabled={isSubscribing}
        className="bg-brand-dark text-white px-8 py-3.5 rounded-full font-body text-xs sm:text-sm tracking-wider uppercase font-semibold hover:bg-brand-rose-deep transition-all shadow-lg disabled:opacity-50 whitespace-nowrap"
      >
        {isSubscribing ? 'Subscribing...' : 'Subscribe'}
      </button>
    </div>
  );
}
