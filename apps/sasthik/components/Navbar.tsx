'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Heart, User, Menu, X, ChevronDown, ChevronRight, 
  Phone, ShoppingBag, MapPin, Truck, Mic, ArrowRight, Sparkles,
  LogOut, Package, Map, Settings
} from 'lucide-react';
import { useWishlistStore } from '@/lib/stores/wishlistStore';
import { useCartStore } from '@/lib/stores/cartStore';
import { useAuthStore } from '@/lib/stores/authStore';
import { getPublicStoreSettings } from '@/lib/api';
import { toast } from 'react-hot-toast';

const navItems = [
  { name: 'Shop All', href: '/jewellery' },
  { name: 'Earrings', href: '/jewellery/earrings' },
  { name: 'Necklaces & Sets', href: '/jewellery/necklaces' },
  { name: 'Bangles & Bracelets', href: '/jewellery/bangles' },
  { name: 'Rings', href: '/jewellery/rings' },
  { name: 'Maang Tikka & Hair', href: '/jewellery/hair' },
  { name: 'Bridal Collection', href: '/jewellery/bridal' },
  { name: 'New Arrivals', href: '/jewellery?sort=newest' },
  { name: 'Sale', href: '/jewellery?sort=price-low' },
];

export default function Navbar() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isFestiveActive, setIsFestiveActive] = useState(false);
  const { isLoggedIn, user, logout } = useAuthStore();
  const { items: wishlistItems, fetchWishlist } = useWishlistStore();
  const { items: cartItems, fetchCart, openDrawer } = useCartStore();

  useEffect(() => {
    setMounted(true);
    const loadFestive = () => {
      getPublicStoreSettings()
        .then((res) => {
          const active = res.success && res.data?.festiveTheme?.activeTheme;
          setIsFestiveActive(Boolean(active && active !== 'none'));
        })
        .catch(() => {});
    };
    loadFestive();
    window.addEventListener('festive-theme-updated', loadFestive);
    return () => window.removeEventListener('festive-theme-updated', loadFestive);
  }, []);
  
  const pathname = usePathname();
  const isAdminPath = pathname?.startsWith('/admin');

  // Fetch cart and wishlist on mount or login change
  useEffect(() => {
    fetchCart();
    fetchWishlist();
  }, [fetchCart, fetchWishlist, isLoggedIn]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setShowSuggestions(false);
  }, [pathname]);

  // Handle Suggestions Fetching (after 3+ letters)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'}/products/suggest?q=${encodeURIComponent(trimmed)}`);
        const data = await response.json();
        if (data.success) {
          setSuggestions(data.data);
          setShowSuggestions(true);
        }
      } catch (err) {
        console.error('Failed to fetch suggestions', err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
  };

  const handleLogout = () => {
    const role = user?.role;
    logout();
    toast.success('Logged out from this device');
    if (role === 'admin' || role === 'sales') {
      window.location.href = '/admin/login';
    } else {
      window.location.href = '/';
    }
  };

  const handleLogoutAll = () => {
    const { logoutAll } = useAuthStore.getState();
    logoutAll();
    toast.success('Logged out from all devices');
  };

  const handleMouseEnter = (itemName: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 768) return; // Disable hover on mobile
    if (itemName === 'Shop All') return; // Direct page link, no megamenu
    setActiveMenu(itemName);
    const rect = e.currentTarget.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const menuWidth = 900;
    
    let left = rect.left + (rect.width / 2) - (menuWidth / 2);
    if (left < 20) left = 20;
    if (left + menuWidth > viewportWidth - 20) {
      left = viewportWidth - menuWidth - 20;
    }
    const relativeLeft = left - rect.left;
    
    setMenuStyle({
      left: `${relativeLeft}px`,
      transform: 'none',
    });
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 100);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (isAdminPath) return null;

  return (
    <header className="w-full z-50 bg-warm-alabaster">
      {/* ── ROW 1: Utility Bar (Desktop Only) ── */}
      <div className="border-b border-gray-100 py-1.5 px-6 md:px-12 bg-brand-cream/60 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs font-body text-gray-700">
          <div className="flex gap-6 items-center">
            <a href="tel:9342661671" className="flex items-center gap-1.5 hover:text-brand-teal font-medium transition-colors"><Phone size={13} className="text-brand-teal" /> +91 93426 61671</a>
            <a href="https://share.google/MHAIIcO5uzrsAp2xv" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-brand-teal font-medium transition-colors">
              <MapPin size={13} className="text-brand-teal" /> Store Locator
            </a>
          </div>
          <div className="flex gap-6 items-center">
            <Link href={"/track-order" as any} className="flex items-center gap-1.5 hover:text-brand-teal font-medium transition-colors">
              <Truck size={13} className="text-brand-teal" /> Track Order
            </Link>
            
            {/* Account Section */}
            {mounted && isLoggedIn ? (
              <div className="relative group/account">
                <button className="flex items-center gap-2 text-brand-dark hover:text-brand-teal transition-colors py-1">
                  <div className="w-6 h-6 rounded-full bg-teal-light flex items-center justify-center border border-teal-medium">
                    <User size={12} className="text-brand-teal" />
                  </div>
                  <span className="font-bold text-[11px] max-w-[80px] truncate">{user?.name?.split(' ')[0] || 'Member'}</span>
                  <ChevronDown size={10} className="group-hover/account:rotate-180 transition-transform duration-300" />
                </button>

                {/* Profile Dropdown */}
                <div className="absolute right-0 top-full pt-3 z-[100] opacity-0 invisible group-hover/account:opacity-100 group-hover/account:visible transition-all duration-300 transform translate-y-2 group-hover/account:translate-y-0">
                  <div className="w-60 bg-warm-alabaster shadow-lg rounded-2xl border border-silver-border overflow-hidden">
                    <div className="px-4 py-3.5 bg-brand-cream border-b border-silver-border">
                      <p className="text-[10px] text-brand-silver-deep uppercase tracking-[0.12em] font-semibold mb-0.5">
                        Welcome back
                      </p>
                      <p className="text-base font-heading font-semibold text-brand-dark capitalize truncate">
                        {user?.name || 'Member'}
                      </p>
                    </div>
                    <div className="py-1.5">
                      {[
                        { label: 'My Profile', icon: User, href: '/profile' },
                        { label: 'My Orders', icon: Package, href: '/orders' },
                        { label: 'Saved Addresses', icon: Map, href: '/addresses' },
                        { label: 'My Wishlist', icon: Heart, href: '/wishlist' },
                        { label: 'Settings', icon: Settings, href: '/settings' },
                      ].map((item) => (
                        <Link
                          key={item.label}
                          href={item.href as any}
                          className="flex items-center gap-3 px-4 py-2.5 text-xs font-medium text-brand-dark hover:bg-brand-cream hover:text-brand-emerald transition-colors group/item"
                        >
                          <item.icon size={15} className="text-brand-emerald shrink-0" />
                          <span>{item.label}</span>
                          <ChevronRight size={12} className="ml-auto text-brand-silver-deep opacity-0 group-hover/item:opacity-100 transition-opacity" />
                        </Link>
                      ))}
                    </div>
                    <div className="p-2 border-t border-silver-border bg-brand-cream/60">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 py-2 text-[11px] font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors uppercase tracking-[0.08em]"
                      >
                        <LogOut size={13} /> Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link 
                href={"/login" as any} 
                className="bg-brand-teal text-white px-5 py-2 rounded-full text-xs font-semibold tracking-wide hover:bg-brand-teal-dark hover:shadow-md transition-all active:scale-95"
              >
                Sign In
              </Link>
            )}

            <Link href={"/wishlist" as any} className="flex items-center gap-1.5 font-medium text-gray-700 hover:text-brand-teal transition-colors border-l border-gray-200 pl-6">
              <Heart size={14} className={mounted && wishlistItems.length > 0 ? "fill-brand-rose-gold text-brand-rose-gold" : "text-brand-rose-deep"} />
              Wishlist ({mounted ? wishlistItems.length : 0})
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              className="flex items-center gap-1.5 font-medium text-gray-700 hover:text-brand-teal transition-colors"
              aria-label="Open shopping bag"
            >
              <ShoppingBag size={14} className="text-brand-teal" />
              Cart ({mounted ? cartItems.length : 0})
            </button>
          </div>
        </div>
      </div>

      {/* ── ROW 2: Logo & Search (Sticky Frosted Minimal Header on scroll) ── */}
      <div className={`px-4 md:px-12 overflow-hidden transition-colors duration-300 ${scrolled ? 'fixed top-0 left-0 right-0 py-2 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-silver-border z-50' : 'relative py-2.5 md:py-3 bg-warm-alabaster border-b border-silver-border'}`}>
        {isFestiveActive && (
          <img
            src="/festive/festive-crackers.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div className="relative z-10 max-w-7xl mx-auto flex items-center justify-between gap-4 md:gap-16">
          
          {/* Mobile Menu Trigger */}
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden text-brand-teal p-1"
          >
            <Menu size={24} />
          </button>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-brand-teal rounded-sm flex items-center justify-center text-white rotate-45 transition-transform group-hover:rotate-[225deg]">
              <span className="-rotate-45 text-lg md:text-xl font-heading leading-none">N</span>
            </div>
            <div className="flex flex-col">
              <span className="font-heading text-xl md:text-2xl font-semibold leading-none tracking-tight text-brand-dark">Niralisai</span>
              <span className="text-[11px] uppercase tracking-[0.18em] text-brand-rose-deep font-semibold mt-0.5">Premium Jewels</span>
            </div>
          </Link>

          {/* Search Pill (Desktop Preferred, but shown minimal on mobile) */}
          <div className="hidden md:flex flex-grow max-w-2xl relative">
            <div className="hidden lg:flex flex-1 max-w-md relative group">
            <form onSubmit={handleSearchSubmit} className="w-full relative">
              <input 
                type="text" 
                placeholder="Search treasures (e.g. 'Bangles', 'Kundan')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => window.dispatchEvent(new CustomEvent('open-search-spotlight'))}
                className="w-full bg-teal-light/50 border border-silver-border rounded-full py-2.5 px-6 pl-12 pr-16 text-[13px] font-body focus:bg-white focus:ring-2 focus:ring-brand-teal/20 transition-colors outline-none"
              />
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-teal opacity-70" size={16} />
              <span className="hidden xl:inline-block absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-gray-500 border border-silver-border bg-warm-alabaster px-1.5 py-0.5 rounded pointer-events-none">
                ⌘K
              </span>
              {searchQuery && (
                <button 
                  type="button" 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-teal transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {/* Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && suggestions.length > 0 && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowSuggestions(false)} />
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-3 bg-warm-alabaster shadow-2xl rounded-2xl border border-silver-border overflow-hidden z-50 p-2"
                  >
                    <div className="px-4 py-2 border-b border-teal-light flex justify-between items-center bg-teal-light/20">
                      <span className="text-[10px] uppercase tracking-widest text-brand-teal font-bold">Suggested Treasures</span>
                      <Sparkles size={12} className="text-brand-rose-gold animate-pulse" />
                    </div>
                    {suggestions.map((item, idx) => (
                      <Link
                        key={idx}
                        href={item.type === 'category' ? `/jewellery/${item.text.toLowerCase()}` : `/product/${item.id}`}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center justify-between px-4 py-3 hover:bg-teal-light/40 transition-colors group rounded-xl"
                      >
                        <div className="flex flex-col">
                          <span className="text-[13px] text-brand-dark group-hover:text-brand-teal transition-colors font-medium">
                            {item.text}
                          </span>
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider font-body">
                            {item.type === 'category' ? 'Category' : `In ${item.category}`}
                          </span>
                        </div>
                        <ArrowRight size={12} className="text-brand-rose-gold opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                      </Link>
                    ))}
                    <button 
                      onClick={() => handleSearchSubmit()}
                      className="w-full py-3 bg-brand-teal text-white text-[11px] font-bold uppercase tracking-[0.2em] mt-2 rounded-xl hover:bg-brand-dark transition-colors shadow-lg"
                    >
                      View All Results for "{searchQuery}"
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
   {/* Trending Dropdown */}
            <AnimatePresence>
              {searchFocused && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-4 right-4 mt-2 bg-white shadow-luxury border border-teal-light p-5 z-50 rounded-xl"
                >
                  <p className="text-[10px] uppercase tracking-widest text-brand-rose-gold font-medium mb-3">Trending Searches</p>
                  <div className="flex flex-wrap gap-2">
                    {['Kundan', 'Oxidised', 'Bridal Set', 'Temple', 'Rings'].map(tag => (
                      <button key={tag} className="px-4 py-2 bg-teal-light hover:bg-teal-medium text-brand-teal text-xs rounded-full transition-colors font-body">
                        {tag}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Right Icons */}
          <div className="flex items-center gap-3 md:hidden">
            <button 
              onClick={() => window.dispatchEvent(new CustomEvent('open-search-spotlight'))}
              aria-label="Open search"
              className="text-brand-teal p-1"
            >
              <Search size={22} />
            </button>
            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping bag"
              className="text-brand-teal relative p-1"
            >
              <ShoppingBag size={22} />
              {mounted && cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-rose-deep text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold">
                  {cartItems.length}
                </span>
              )}
            </button>
          </div>

        </div>

        {/* Mobile Search Input Expansion */}
        <AnimatePresence>
          {isMobileSearchOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden bg-white px-4 pb-4"
            >
              <form onSubmit={handleSearchSubmit} className="relative mt-2">
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Search for jewels, collections..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-teal-light/40 border border-teal-light rounded-full py-3 px-6 pl-12 text-sm outline-none focus:ring-2 focus:ring-brand-teal/20 transition-all font-body"
                />
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-brand-teal opacity-50" size={18} />
                <button 
                  type="button" 
                  onClick={() => { setSearchQuery(''); setIsMobileSearchOpen(false); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <X size={16} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── ROW 3: Mega Menu Bar (Desktop Only) ── */}
      <nav className="hidden md:block py-1 bg-warm-alabaster border-b border-silver-border">
        <div className="max-w-7xl mx-auto px-6 flex justify-center items-center gap-7 lg:gap-9">
          {navItems.map((item) => (
            <div 
              key={item.name} 
              className="relative py-2 group"
              onMouseEnter={(e) => handleMouseEnter(item.name, e)}
              onMouseLeave={() => setActiveMenu(null)}
            >
              <Link 
                href={item.href as any}
                className="font-body text-[12px] tracking-[0.08em] uppercase text-brand-dark hover:text-brand-teal transition-colors font-semibold relative py-1 whitespace-nowrap"
              >
                {item.name}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-brand-rose-gold transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:w-full" />
              </Link>

              <AnimatePresence>
                {activeMenu === item.name && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    style={menuStyle}
                    className="absolute top-full w-[900px] bg-white shadow-luxury border border-gray-100 border-t-[3px] border-t-brand-teal rounded-b-2xl p-10 z-[60]"
                  >
                  <div className="grid grid-cols-4 gap-10">
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-5">Shop by Type</h4>
                      <ul className="flex flex-col gap-3 font-body text-sm text-gray-700">
                        <li><Link href={"/jewellery/earrings" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Jhumkas</Link></li>
                        <li><Link href={"/jewellery/earrings" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Studs</Link></li>
                        <li><Link href={"/jewellery/earrings" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Chandbalis</Link></li>
                        <li><Link href={"/jewellery/bangles" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Bangles</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-5">Shop by Style</h4>
                      <ul className="flex flex-col gap-3 font-body text-sm text-gray-700">
                        <li><Link href={"/jewellery" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Traditional</Link></li>
                        <li><Link href={"/jewellery" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Contemporary</Link></li>
                        <li><Link href={"/jewellery/bridal" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Bridal Look</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-5">Explore</h4>
                      <ul className="flex flex-col gap-3 font-body text-sm text-gray-700">
                       <li><Link href={"/jewellery?sort=newest" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">New Arrivals</Link></li>
                        <li><Link href={"/jewellery?sort=price-low" as any} className="hover:text-brand-teal hover:pl-1.5 transition-all">Best Deals</Link></li>
                      </ul>
                    </div>
                    <div className="bg-teal-light p-6 rounded-xl flex flex-col justify-end min-h-[180px] relative border border-teal-medium">
                       <div>
                         <div className="font-heading text-2xl font-semibold text-brand-dark mb-1">Niralisai Jewels</div>
                         <p className="text-xs uppercase tracking-wider text-brand-rose-deep font-semibold mb-3">
                           Premium Indian Jewellery
                         </p>
                       </div>
                       <h5 className="font-heading text-lg text-brand-teal font-medium mb-3 italic">The Festive Edit</h5>
                       <Link href={"/jewellery/bridal" as any} className="text-xs uppercase tracking-wider font-bold text-brand-dark hover:text-brand-teal transition-colors flex items-center gap-1">Explore <ArrowRight size={12} /></Link>
                    </div>
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </nav>

      {/* ── MOBILE SLIDE-IN DRAWER ── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] md:hidden"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-[85%] max-w-sm bg-warm-alabaster z-[110] md:hidden flex flex-col shadow-2xl"
            >
              {/* Top Header & Quick Member Bar (Sasthik Warm Alabaster & Brand Cream) */}
              <div className="bg-brand-cream border-b border-silver-border px-5 pt-5 pb-4 shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-brand-teal rounded-sm flex items-center justify-center text-white rotate-45">
                      <span className="-rotate-45 text-xs font-heading">N</span>
                    </div>
                    <span className="font-heading text-lg font-semibold text-brand-dark tracking-tight">
                      Niralisai
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-1.5 rounded-full bg-warm-alabaster border border-silver-border text-brand-silver-deep hover:text-brand-dark transition-colors"
                  >
                    <X size={17} />
                  </button>
                </div>

                {mounted && isLoggedIn ? (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <p className="font-body text-sm font-semibold text-brand-dark capitalize truncate">
                        Welcome, {user?.name?.split(' ')[0] || 'Member'}
                      </p>
                      <Link
                        href={"/profile" as any}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="text-xs font-semibold text-brand-teal hover:underline shrink-0"
                      >
                        My Profile &rsaquo;
                      </Link>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Orders', href: '/orders' },
                        { label: 'Wishlist', href: '/wishlist' },
                        { label: 'Addresses', href: '/addresses' },
                      ].map((pill) => (
                        <Link
                          key={pill.label}
                          href={pill.href as any}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="py-1.5 px-2 rounded-full bg-warm-alabaster border border-silver-border text-[11px] font-body font-semibold text-center text-brand-dark hover:border-brand-teal hover:text-brand-teal transition-colors"
                        >
                          {pill.label}
                        </Link>
                      ))}
                    </div>
                  </>
                ) : (
                  <Link
                    href={"/login" as any}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block w-full py-2.5 rounded-full bg-brand-teal text-white text-center text-xs font-body font-semibold uppercase tracking-[0.08em] hover:bg-brand-teal-dark transition-colors"
                  >
                    Sign In / Register
                  </Link>
                )}
              </div>

              {/* Middle Category List (Matches Sasthik Montserrat Navbar Font) */}
              <div className="flex-grow overflow-y-auto px-5 py-2 divide-y divide-silver-border/60">
                {[
                  { name: 'New Arrivals', href: '/jewellery?sort=newest' },
                  { name: 'Bridal Collection', href: '/jewellery/bridal' },
                  { name: 'Necklaces & Sets', href: '/jewellery/necklaces' },
                  { name: 'Earrings', href: '/jewellery/earrings' },
                  { name: 'Bangles & Bracelets', href: '/jewellery/bangles' },
                  { name: 'Rings', href: '/jewellery/rings' },
                  { name: 'Maang Tikka & Hair', href: '/jewellery/hair' },
                  { name: 'Shop All', href: '/jewellery' },
                  { name: 'Sale', href: '/jewellery?sort=price-low', isSale: true },
                ].map((item) => (
                  <Link
                    key={item.name}
                    href={item.href as any}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between py-3.5 group"
                  >
                    <span
                      className={`font-body text-xs uppercase tracking-[0.1em] font-semibold transition-colors ${
                        item.isSale
                          ? 'text-brand-rose-deep'
                          : 'text-brand-dark group-hover:text-brand-teal'
                      }`}
                    >
                      {item.name}
                    </span>
                    <ChevronRight
                      size={14}
                      className="text-brand-silver-deep group-hover:text-brand-teal transition-colors"
                    />
                  </Link>
                ))}
              </div>

              {/* Minimalist Bottom Utility Row */}
              <div className="px-5 py-4 border-t border-silver-border bg-warm-alabaster flex items-center justify-between text-xs font-medium shrink-0">
                <Link
                  href={"/settings" as any}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-brand-silver-deep hover:text-brand-dark underline underline-offset-4"
                >
                  Settings
                </Link>
                <Link
                  href={"/track-order" as any}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-brand-silver-deep hover:text-brand-dark underline underline-offset-4"
                >
                  Track Order
                </Link>
                {mounted && isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    className="text-red-700 hover:text-red-800 underline underline-offset-4"
                  >
                    Sign Out
                  </button>
                ) : (
                  <Link
                    href={"/login" as any}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-brand-emerald font-semibold underline underline-offset-4"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}