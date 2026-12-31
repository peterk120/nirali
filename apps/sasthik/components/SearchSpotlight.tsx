'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { getProducts } from '@/lib/api';

const quickFilters = [
  { label: 'Under ₹999', href: '/jewellery?sort=price-low' },
  { label: 'Pearl Chokers', href: '/jewellery/necklaces' },
  { label: 'Bridal Sets', href: '/jewellery/bridal' },
  { label: 'Earrings', href: '/jewellery/earrings' },
];

export default function SearchSpotlight() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setIsOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}` as any);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    const handleOpenEvent = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-search-spotlight', handleOpenEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-search-spotlight', handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60);
      if (trending.length === 0) {
        getProducts({ limit: 4 }).then((res) => {
          if (res.success && res.data) {
            const list = Array.isArray(res.data) ? res.data : (res.data as any).data || [];
            setTrending(list.slice(0, 4));
          }
        });
      }
    }
  }, [isOpen, trending.length]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await getProducts({ search: trimmed, limit: 6 });
        if (res.success && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data as any).data || [];
          setResults(list);
        }
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const showSuggestions = query.trim().length >= 3;
  const displayList = showSuggestions ? results : trending;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[130] flex items-start justify-center pt-16 sm:pt-24 px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-brand-dark/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Visual jewellery search"
            className="relative z-10 w-full max-w-2xl bg-warm-alabaster border border-silver-border rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Search Input Header */}
            <form onSubmit={handleSubmit} className="flex items-center gap-3 px-6 py-4 border-b border-silver-border bg-brand-cream">
              <Search size={19} className="text-brand-teal shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type at least 3 letters (e.g. 'Bangles', 'Kundan')..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-sm sm:text-base text-brand-dark placeholder:text-gray-500 focus:outline-none font-body"
              />
              {query.trim() && (
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-full bg-brand-emerald text-white text-[11px] font-semibold uppercase tracking-[0.08em] hover:bg-brand-emerald-dark transition-colors shrink-0"
                >
                  Search
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close search spotlight"
                className="p-1 text-gray-600 hover:text-brand-dark"
              >
                <X size={18} />
              </button>
            </form>

            {/* One-Tap Quick Filters */}
            <div className="px-6 py-3 border-b border-silver-border flex flex-wrap items-center gap-2 bg-warm-alabaster">
              <span className="text-[11px] uppercase tracking-[0.08em] font-semibold text-brand-rose-deep mr-1">
                Quick Edits:
              </span>
              {quickFilters.map((f) => (
                <Link
                  key={f.label}
                  href={f.href as any}
                  onClick={() => setIsOpen(false)}
                  className="px-3 py-1 rounded-full bg-brand-cream border border-silver-border text-xs font-medium text-brand-dark hover:border-brand-teal hover:text-brand-teal transition-colors"
                >
                  {f.label}
                </Link>
              ))}
            </div>

            {/* Visual Thumbnail Previews */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs uppercase tracking-[0.08em] font-semibold text-gray-600 flex items-center gap-1.5">
                  <Sparkles size={13} className="text-brand-rose-deep" />
                  {query.trim()
                    ? loading
                      ? 'Searching Archive...'
                      : `${results.length} Matching Pieces`
                    : 'Trending Creations'}
                </span>
                {query.trim() && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}` as any}
                    onClick={() => setIsOpen(false)}
                    className="text-xs font-semibold text-brand-teal-dark hover:underline flex items-center gap-1"
                  >
                    View All Results <ArrowRight size={13} />
                  </Link>
                )}
              </div>

              {displayList.length === 0 && !loading ? (
                <p className="text-sm text-gray-600 py-8 text-center">
                  No pieces found for &ldquo;{query}&rdquo;. Try searching &ldquo;Kundan&rdquo;, &ldquo;Pearl&rdquo;, or &ldquo;Bangles&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {displayList.map((item) => (
                    <Link
                      key={item._id || item.id}
                      href={`/product/${item.slug || item._id || item.id}` as any}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3.5 p-2.5 rounded-xl border border-silver-border bg-white hover:border-brand-teal transition-colors group"
                    >
                      <div className="w-14 h-16 rounded-lg overflow-hidden bg-brand-cream border border-silver-border shrink-0 relative">
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">
                            Niralisai
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-grow">
                        <p className="text-sm font-semibold text-brand-dark group-hover:text-brand-teal truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-gray-500 uppercase tracking-wider">
                          {item.category || 'Jewellery'}
                        </p>
                        <p className="text-sm font-semibold text-brand-dark mt-0.5 tabular-nums">
                          ₹{(item.price || 0).toLocaleString()}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
