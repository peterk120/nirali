'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  Heart, Phone, Mail, MapPin, Instagram, 
  Facebook, Youtube, Share2, ExternalLink
} from 'lucide-react';

const footerLinks = [
  {
    title: "Quick Links",
    links: [
      { label: "Shop All Jewellery", href: "/jewellery" },
      { label: "Store Locator", href: "https://share.google/MHAIIcO5uzrsAp2xv" },
      { label: "Our Boutique", href: "https://nirali-boutique.vercel.app/" },
      { label: "Bridal Collection", href: "/jewellery/bridal" },
    ]
  },
  {
    title: "Help & Policies",
    links: [
      { label: "Track Order", href: "/track-order" },
      { label: "Shipping Policy", href: "/shipping-policy" },
      { label: "Refund & Returns", href: "/refund-policy" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms" },
    ]
  }
];

export default function Footer() {
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith('/admin');

  if (isAdminPath) return null;

  const year = new Date().getFullYear();

  return (
    <footer className="bg-brand-dark text-white font-body pt-10 pb-6 md:pt-16 md:pb-8 border-t border-brand-rose-gold/30">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12 mb-10 md:mb-16">
          
          {/* Column 1: Branding & Social */}
          <div className="flex flex-col gap-4 md:gap-6">
            <div>
              <div className="font-heading text-2xl md:text-3xl mb-2 text-white font-semibold">Niralisai Jewels</div>
              <p className="text-xs uppercase tracking-[0.2em] text-silver-light font-semibold">
                Premium Indian Jewellery
              </p>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed max-w-xs">
              Look Royal. Pay Less. Discover exquisite imitation jewellery inspired by tradition, crafted for the modern woman.
            </p>
            <div className="flex gap-3 md:gap-4 mt-1 md:mt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Niralisai Jewels on Instagram"
                className="w-9 h-9 md:w-10 md:h-10 border border-white/10 flex items-center justify-center text-brand-rose-gold hover:bg-brand-rose-gold hover:text-white transition-all duration-300 rounded-sm"
              >
                <Instagram size={16} />
              </a>
              <a
                href="https://wa.me/919342661671"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with Niralisai Jewels"
                className="w-9 h-9 md:w-10 md:h-10 border border-white/10 flex items-center justify-center text-brand-rose-gold hover:bg-brand-rose-gold hover:text-white transition-all duration-300 rounded-sm"
              >
                <Share2 size={16} />
              </a>
            </div>
          </div>

          {/* Columns 2 & 3: Links */}
          {footerLinks.map((section, idx) => (
            <div key={idx}>
              <h4 className="text-sm font-heading font-semibold text-white border-b border-white/15 pb-3 md:pb-4 mb-4 md:mb-6 tracking-wider">
                {section.title}
              </h4>
              <ul className="flex flex-col gap-2.5 md:gap-3">
                {section.links.map((link, i) => (
                  <li key={i}>
                    {link.href.startsWith('http') ? (
                       <a 
                        href={link.href} 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gray-300 hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        {link.label} <ExternalLink size={12} />
                      </a>
                    ) : (
                      <Link 
                        href={link.href as any} 
                        className="text-sm text-gray-300 hover:text-white transition-colors block"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Column 4: Contact */}
          <div>
            <h4 className="text-sm font-heading font-semibold text-white border-b border-white/15 pb-3 md:pb-4 mb-4 md:mb-6 tracking-wider">
              Visit Our Store
            </h4>
            <div className="flex flex-col gap-4 md:gap-5">
              <div className="flex items-start gap-3 group cursor-pointer" onClick={() => window.open('https://share.google/MHAIIcO5uzrsAp2xv', '_blank')}>
                <MapPin size={15} className="text-brand-silver mt-1 shrink-0" />
                <p className="text-sm text-gray-300 group-hover:text-white transition-colors leading-relaxed">
                  Shop No. 17, Kandhaswarna Shopping Mall, Saradha College Main Road, Fairlands, Salem, TN 636016
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={15} className="text-brand-silver shrink-0" />
                <a href="tel:9342661671" className="text-sm text-gray-300 hover:text-white transition-colors">+91 93426 61671</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={15} className="text-brand-silver shrink-0" />
                <a href="mailto:niralisaijewels@gmail.com" className="text-sm text-gray-300 hover:text-white transition-colors">niralisaijewels@gmail.com</a>
              </div>
              
              <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
                <p className="text-xs uppercase tracking-wider text-silver-light font-semibold">Private Concierge &amp; VIP</p>
                <Link href="https://wa.me/919342661671" target="_blank" className="bg-white/10 hover:bg-white/15 p-3 rounded-lg flex items-center justify-between group transition-all">
                  <span className="text-xs font-medium text-white">Chat with a Stylist</span>
                  <ExternalLink size={13} className="text-brand-silver" />
                </Link>
                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('open-vip-drawer'))}
                  className="bg-transparent border border-brand-silver/40 hover:bg-white/10 p-3 rounded-lg flex items-center justify-between transition-all text-left"
                >
                  <span className="text-xs font-medium text-silver-light">Join the Inner Circle</span>
                  <span className="text-[10px] uppercase tracking-[0.08em] text-brand-silver font-semibold">VIP</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/10 pt-6 md:pt-8 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          <p className="text-xs text-gray-300 tracking-wide order-2 md:order-1 text-center md:text-left">
            © {year} Niralisai Jewels. All rights reserved.
          </p>
          
          <div className="flex items-center gap-3 md:gap-4 order-1 md:order-2">
            <span className="text-xs uppercase tracking-wider text-gray-300 mr-1 md:mr-2">Trusted Payments:</span>
            <div className="flex gap-2 md:gap-3 text-xs items-center text-white font-medium">
              <span className="border border-white/25 px-2.5 py-1 rounded">VISA</span>
              <span className="border border-white/25 px-2.5 py-1 rounded">UPI</span>
              <span className="border border-white/25 px-2.5 py-1 rounded">RAZORPAY</span>
            </div>
          </div>

          <div className="text-xs text-gray-300 flex flex-col items-center md:items-end gap-1 order-3">
            <p className="text-xs uppercase tracking-wider text-gray-300">
              Handcrafted within India
            </p>
            <p className="text-[9px] tracking-[0.3em] uppercase text-brand-rose-gold/60 font-bold mt-0.5">
               <a 
                href="https://prajan-portfoli.vercel.app/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="hover:text-brand-rose-gold transition-colors duration-300"
               >
                 Prajan
               </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}