'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts } from '@/lib/api';

const filterGroups = [
  { name: 'Category', options: ['Earrings', 'Necklaces', 'Bangles', 'Rings', 'Hair Accessories', 'Bridal'] },
  { name: 'Occasion', options: ['Bridal & Sangeet', 'Festive Temple', 'Minimalist Office'] },
  { name: 'Neckline', options: ['Deep V', 'High Neck', 'Boat Neck'] },
  { name: 'Price', options: ['Under ₹500', '₹500 - ₹1000', '₹1000 - ₹2000', 'Over ₹2000'] },
  { name: 'Material', options: ['Kundan', 'Oxidised', 'Brass', 'CZ / American Diamond', 'Pearl'] },
];

type SortOption = 'newest' | 'price-low' | 'price-high';

export default function AllProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({
    Category: [],
    Occasion: [],
    Neckline: [],
    Price: [],
    Material: [],
  });
  const [sortBy, setSortBy] = useState<SortOption>('newest');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await getProducts({ limit: 60 });
        if (response.success && response.data) {
          const allProducts = Array.isArray(response.data) ? response.data : (response.data as any).data || [];
          setProducts(allProducts);
        }
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const toggleFilter = (group: string, option: string) => {
    setSelectedFilters((prev) => {
      const current = prev[group] || [];
      const exists = current.includes(option);
      return {
        ...prev,
        [group]: exists ? current.filter((item) => item !== option) : [...current, option],
      };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({ Category: [], Occasion: [], Neckline: [], Price: [], Material: [] });
  };

  const activeFilterCount = Object.values(selectedFilters).reduce((sum, arr) => sum + arr.length, 0);

  const filteredProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      const catSelected = selectedFilters.Category;
      if (catSelected.length > 0) {
        const pCat = (p.category || '').toLowerCase();
        const matchesCat = catSelected.some((c) => pCat.includes(c.toLowerCase().replace('s', '')));
        if (!matchesCat) return false;
      }

      const priceSelected = selectedFilters.Price;
      if (priceSelected.length > 0) {
        const price = Number(p.price || 0);
        const matchesPrice = priceSelected.some((range) => {
          if (range === 'Under ₹500') return price < 500;
          if (range === '₹500 - ₹1000') return price >= 500 && price <= 1000;
          if (range === '₹1000 - ₹2000') return price > 1000 && price <= 2000;
          if (range === 'Over ₹2000') return price > 2000;
          return true;
        });
        if (!matchesPrice) return false;
      }

      const matSelected = selectedFilters.Material;
      if (matSelected.length > 0) {
        const text = `${p.material || ''} ${p.name || ''} ${p.description || ''}`.toLowerCase();
        const matchesMat = matSelected.some((m) => text.includes(m.split(' ')[0].toLowerCase()));
        if (!matchesMat) return false;
      }

      const occasionSelected = selectedFilters.Occasion;
      if (occasionSelected.length > 0) {
        const text = `${p.style || ''} ${p.category || ''} ${p.name || ''} ${p.description || ''}`.toLowerCase();
        const matchesOcc = occasionSelected.some((o) => {
          if (o === 'Bridal & Sangeet') return text.includes('bridal') || text.includes('kundan') || text.includes('choker');
          if (o === 'Festive Temple') return text.includes('temple') || text.includes('traditional') || text.includes('jhumka');
          if (o === 'Minimalist Office') return text.includes('minimal') || text.includes('stud') || text.includes('sleek');
          return true;
        });
        if (!matchesOcc) return false;
      }

      const necklineSelected = selectedFilters.Neckline;
      if (necklineSelected.length > 0) {
        const text = `${p.category || ''} ${p.name || ''} ${p.description || ''}`.toLowerCase();
        const matchesNeck = necklineSelected.some((n) => {
          if (n === 'Deep V') return text.includes('long') || text.includes('layered') || text.includes('haar') || text.includes('pendant');
          if (n === 'High Neck') return text.includes('choker') || text.includes('earring') || text.includes('jhumka');
          if (n === 'Boat Neck') return text.includes('collar') || text.includes('necklace') || text.includes('stud');
          return true;
        });
        if (!matchesNeck) return false;
      }

      return true;
    });

    if (sortBy === 'price-low') {
      return [...filtered].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === 'price-high') {
      return [...filtered].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    return filtered;
  }, [products, selectedFilters, sortBy]);

  return (
    <div className="bg-warm-alabaster min-h-screen">
      {/* Breadcrumbs */}
      <div className="bg-brand-cream border-b border-gray-100 py-4">
        <div className="container mx-auto px-6 text-xs font-body text-gray-600 tracking-wider uppercase flex gap-2">
          <Link href="/" className="hover:text-brand-teal transition-colors">Home</Link>
          <span>/</span>
          <span className="text-brand-teal-dark font-semibold">Full Collection</span>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-7 md:py-12">
        <div className="flex flex-col md:flex-row gap-10 lg:gap-12">
          {/* Sidebar Filters (Desktop) */}
          <aside className="hidden md:block w-64 shrink-0">
            <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-6">
              <h2 className="font-heading text-2xl font-semibold text-brand-dark">Refine Selection</h2>
              {activeFilterCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs font-semibold text-brand-rose-deep hover:underline"
                >
                  Clear ({activeFilterCount})
                </button>
              )}
            </div>
            <div className="flex flex-col gap-8">
              {filterGroups.map((filter) => (
                <div key={filter.name}>
                  <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-3.5">{filter.name}</h4>
                  <div className="flex flex-col gap-2.5">
                    {filter.options.map((opt) => {
                      const checked = selectedFilters[filter.name]?.includes(opt);
                      return (
                        <label key={opt} className="flex items-center gap-3 cursor-pointer group text-gray-700 hover:text-brand-dark">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleFilter(filter.name, opt)}
                            className="w-4 h-4 rounded border-gray-300 text-brand-teal focus:ring-brand-teal accent-brand-teal"
                          />
                          <span className="text-sm font-body">{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-grow">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4 mb-8 pb-6 border-b border-gray-200">
              <div>
                <h1 className="font-heading text-3xl md:text-5xl font-semibold text-brand-dark mb-1.5">
                  The <span className="text-brand-teal">Entire</span> Edit
                </h1>
                <p className="text-xs md:text-sm text-gray-600 font-body">
                  Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'treasure' : 'treasures'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="md:hidden flex items-center gap-2 bg-teal-light text-brand-teal-dark px-4 py-2.5 rounded-lg text-xs font-semibold border border-teal-medium"
                >
                  <SlidersHorizontal size={14} /> Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
                </button>
                <div className="relative flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white">
                  <span className="text-xs text-gray-600 font-medium">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort products"
                    className="text-xs font-semibold text-brand-teal-dark bg-transparent focus:outline-none cursor-pointer pr-4 appearance-none"
                  >
                    <option value="newest">New Arrivals</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                  </select>
                  <ChevronDown size={14} className="text-brand-teal pointer-events-none -ml-3" />
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {loading ? (
              <ProductGridSkeleton count={6} columns="grid-cols-2 md:grid-cols-2 lg:grid-cols-3" />
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-brand-cream rounded-3xl border border-dashed border-gray-300 px-6">
                <p className="font-body text-gray-700 text-sm mb-4">
                  No jewellery pieces match your current filters.
                </p>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="bg-brand-teal text-white px-6 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider hover:bg-brand-teal-dark transition-colors"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-x-6 sm:gap-y-10 md:gap-x-7 md:gap-y-12">
                {filteredProducts.map((p) => (
                  <ProductCard key={p.id || p._id} {...p} id={p.id || p._id} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[100] md:hidden"
            onClick={() => setMobileFiltersOpen(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-white p-6 overflow-y-auto flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
                <h2 className="font-heading text-2xl font-semibold text-brand-dark">Refine Selection</h2>
                <button onClick={() => setMobileFiltersOpen(false)} aria-label="Close filters">
                  <X size={24} className="text-gray-600" />
                </button>
              </div>
              <div className="flex flex-col gap-8 flex-grow">
                {filterGroups.map((filter) => (
                  <div key={filter.name}>
                    <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-3.5">{filter.name}</h4>
                    <div className="flex flex-col gap-3">
                      {filter.options.map((opt) => {
                        const checked = selectedFilters[filter.name]?.includes(opt);
                        return (
                          <label key={opt} className="flex items-center gap-3 cursor-pointer text-gray-700">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleFilter(filter.name, opt)}
                              className="w-5 h-5 rounded border-gray-300 text-brand-teal accent-brand-teal"
                            />
                            <span className="text-sm font-body">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-gray-100 flex gap-3">
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="px-5 py-3.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold uppercase tracking-wider"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="flex-grow bg-brand-teal text-white py-3.5 rounded-xl font-semibold tracking-wider uppercase text-xs shadow-md"
                >
                  Show {filteredProducts.length} Results
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
