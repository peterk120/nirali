'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { getPublicStoreSettings, FestiveThemeId } from '@/lib/api';

const DEFAULT_FESTIVE_GREETINGS: Partial<Record<FestiveThemeId, string>> = {
  diwali: '✨ Happy Diwali! Illuminate Your Celebrations with Heirloom Temple & Kundan Sets',
  new_year: '✨ Happy New Year! Step Into the Year with Timeless Artisanal Sparkle',
  pongal: '☀️ Happy Pongal & Makar Sankranti! Festive Heritage Jewellery Collection Live',
  valentines: '♥ Gift Timeless Elegance — Complimentary Velvet Box & Personalised Note',
  akshaya_tritiya: '✦ Akshaya Tritiya Special — Auspicious Micro-Gold Heirlooms Now Live',
  navratri: '🌼 Navratri & Dussehra Edit — Statement Chokers & Jhumkas for Every Night',
  wedding: '💐 Royal Wedding Season — Complete Bridal Trousseau Sets Starting ₹1,499',
  christmas: '❄ Season’s Greetings! Unwrap Signature Velvet-Boxed Jewellery Gifts',
};

const baseMessages = [
  'Complimentary Insured Delivery on orders above ₹499',
  '1-Micron Micro-Gold Plated · Nickel-Free & Skin-Friendly',
  'Easy 7-Day Returns · Signature Velvet Keepsake Packaging',
];

export default function AnnouncementBar() {
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith('/admin');
  const [index, setIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [messages, setMessages] = useState<string[]>(baseMessages);

  useEffect(() => {
    if (isAdminPath) return;
    getPublicStoreSettings().then((res) => {
      const ft = res.success && res.data?.festiveTheme;
      if (ft && ft.activeTheme && ft.activeTheme !== 'none') {
        const festiveMsg =
          ft.customBannerText?.trim() || DEFAULT_FESTIVE_GREETINGS[ft.activeTheme];
        if (festiveMsg) {
          setMessages([festiveMsg, ...baseMessages]);
        }
      }
    });
  }, [isAdminPath]);

  useEffect(() => {
    if (isAdminPath) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isAdminPath, messages.length]);

  if (!isVisible || isAdminPath) return null;

  return (
    <div className="bg-brand-teal text-white py-2 px-4 relative overflow-hidden group">
      <div className="max-w-7xl mx-auto flex justify-center items-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={`${index}-${messages[index]}`}
            initial={{ y: 16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="font-body text-xs md:text-[13px] font-medium tracking-wide text-center text-white"
          >
            {messages[index % messages.length]}
          </motion.p>
        </AnimatePresence>
      </div>

      <button
        onClick={() => setIsVisible(false)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/75 hover:text-white transition-colors"
        aria-label="Close announcement"
      >
        <X size={14} />
      </button>
    </div>
  );
}
