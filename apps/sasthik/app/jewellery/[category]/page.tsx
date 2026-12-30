'use client';

import { useState, useEffect } from 'react';
import ProductCard from '@/components/ProductCard';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getProducts } from '@/lib/api';

const filters = [
  { name: 'Price', options: ['Under ₹500', '₹500 - ₹1000', '₹1000 - ₹2000', 'Over ₹2000'] },
  { name: 'Material', options: ['Kundan', 'Oxidised', 'Brass', 'CZ / American Diamond', 'Pearl'] },
  { name: 'Style', options: ['Traditional', 'Contemporary', 'Minimalist', 'Bridal', 'Temple'] },
  { name: 'Plating', options: ['Gold Plated', 'Silver Plated', 'Rose Gold Plated', 'Rhodium'] },
];

export default function CategoryPage({ params }: { params: { category: string } }) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'newest' | 'price-low' | 'price-high'>('newest');
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({
    Price: [],
    Material: [],
    Style: [],
    Plating: [],
  });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await getProducts({ category: params.category });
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
  }, [params.category]);

  const categoryName = params.category.charAt(0).toUpperCase() + params.category.slice(1);

  const toggleFilter = (group: string, option: string) => {
    setSelectedFilters((prev) => {
      const current = prev[group] || [];
      return {
        ...prev,
        [group]: current.includes(option) ? current.filter((i) => i !== option) : [...current, option],
      };
    });
  };

  const filteredProducts = products
    .filter((p) => {
      if (selectedFilters.Price.length > 0) {
        const price = Number(p.price || 0);
        const ok = selectedFilters.Price.some((r) => {
          if (r === 'Under ₹500') return price < 500;
          if (r === '₹500 - ₹1000') return price >= 500 && price <= 1000;
          if (r === '₹1000 - ₹2000') return price > 1000 && price <= 2000;
          if (r === 'Over ₹2000') return price > 2000;
          return true;
        });
        if (!ok) return false;
      }
      if (selectedFilters.Material.length > 0) {
        const text = `${p.material || ''} ${p.name || ''} ${p.description || ''}`.toLowerCase();
        if (!selectedFilters.Material.some((m) => text.includes(m.split(' ')[0].toLowerCase()))) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-low') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price-high') return (b.price || 0) - (a.price || 0);
      return 0;
    });

  return (
    <div className="bg-warm-alabaster min-h-screen">
      {/* Breadcrumbs */}
      <div className="bg-brand-cream border-b border-gray-100 py-4">
        <div className="container mx-auto px-6 text-xs font-body text-gray-600 tracking-wider uppercase flex gap-2">
          <span>Home</span> / <span>Jewellery</span> / <span className="text-brand-teal-dark font-semibold">{categoryName}</span>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row gap-12">
          
          {/* Sidebar Filters (Desktop) */}
          <aside className="hidden md:block w-64 shrink-0">
            <h2 className="font-heading text-2xl font-semibold text-brand-dark mb-8 border-b border-gray-200 pb-4">Filters</h2>
            <div className="flex flex-col gap-8">
              {filters.map((filter) => (
                <div key={filter.name}>
                  <h4 className="text-xs uppercase tracking-wider text-brand-rose-deep font-bold mb-4">{filter.name}</h4>
                  <div className="flex flex-col gap-3">
                    {filter.options.map((opt) => (
                      <label key={opt} className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={selectedFilters[filter.name]?.includes(opt) || false}
                          onChange={() => toggleFilter(filter.name, opt)}
                          className="w-4 h-4 rounded border-gray-300 text-brand-teal focus:ring-brand-teal accent-brand-teal"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-brand-teal transition-colors font-body">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-grow">
            <div className="flex justify-between items-end mb-10 pb-6 border-b border-gray-200">
              <div>
                <h1 className="font-heading text-4xl md:text-5xl font-semibold text-brand-dark mb-2">{categoryName}</h1>
                <p className="text-xs md:text-sm text-gray-600 font-body">{filteredProducts.length} Results found</p>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setMobileFiltersOpen(true)}
                  className="md:hidden flex items-center gap-2 bg-teal-light text-brand-teal-dark px-4 py-2 rounded-lg text-xs font-semibold border border-teal-medium"
                >
                  <SlidersHorizontal size={14} /> Filters
                </button>
                <div className="relative flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 bg-white">
                  <span className="text-xs text-gray-600 font-medium">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as 'newest' | 'price-low' | 'price-high')}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
                {[...Array(6)].map((_, i) => <div key={i} className="h-80 bg-teal-light rounded-xl" />)}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20 bg-brand-cream rounded-3xl border border-dashed border-gray-300">
                <p className="font-body text-gray-700 text-sm">No products found in this category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
              className="absolute right-0 top-0 bottom-0 w-[85%] bg-white p-8 overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-10">
                <h2 className="font-heading text-3xl">Filters</h2>
                <button onClick={() => setMobileFiltersOpen(false)}><X size={24} className="text-gray-400" /></button>
              </div>
              <div className="flex flex-col gap-10">
                {filters.map((filter) => (
                  <div key={filter.name}>
                    <h4 className="text-[11px] uppercase tracking-[0.2em] text-brand-rose-gold font-bold mb-4">{filter.name}</h4>
                    <div className="flex flex-col gap-4">
                      {filter.options.map((opt) => (
                        <label key={opt} className="flex items-center gap-4 cursor-pointer">
                          <input type="checkbox" className="w-5 h-5 rounded border-teal-light text-brand-teal" />
                          <span className="text-[14px] text-gray-600 font-body">{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <button className="w-full bg-brand-teal text-white py-4 mt-12 rounded-lg font-bold tracking-widest uppercase text-xs">Apply Filters</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
