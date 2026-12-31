'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ProductCard';
import { ProductGridSkeleton } from '@/components/ProductSkeleton';
import { Search, SlidersHorizontal, ArrowRight } from 'lucide-react';
import { getProducts } from '@/lib/api';
import Link from 'next/link';

function SearchResultsContent() {
  const searchParams = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(Boolean(query));

  useEffect(() => {
    if (!query) {
      setProducts([]);
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        setLoading(true);
        const response = await getProducts({ search: query, limit: 48 });
        if (response.success && response.data) {
          const results = Array.isArray(response.data) ? response.data : (response.data as any).data || [];
          setProducts(results);
        }
      } catch (err) {
        console.error('Search failed', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <div className="bg-warm-alabaster min-h-screen">
      {/* Header */}
      <div className="bg-brand-cream border-b border-champagne-border py-12 md:py-16">
        <div className="container mx-auto px-6 text-center">
          <h1 className="font-heading text-4xl md:text-6xl font-semibold text-brand-dark mb-3">
            Search <span className="italic text-brand-teal">Results</span>
          </h1>
          <p className="text-xs md:text-sm text-gray-600 font-body tracking-[0.08em] uppercase">
            {loading ? 'Searching our archive...' : `Showing results for "${query}"`}
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-16">
        {loading ? (
          <ProductGridSkeleton count={8} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
        ) : products.length === 0 ? (
          <div className="max-w-2xl mx-auto text-center py-16 bg-brand-cream rounded-3xl border border-champagne-border p-10">
            <Search size={42} className="mx-auto text-brand-teal mb-5 opacity-50" />
            <h2 className="font-heading text-3xl font-semibold text-brand-dark mb-3">No pieces found</h2>
            <p className="text-gray-600 mb-8 font-body text-sm leading-relaxed">
              We couldn&apos;t find any matches for &ldquo;{query}&rdquo;. Explore our curated categories below.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {['Bangles', 'Earrings', 'Necklaces', 'Bridal'].map(cat => (
                <Link 
                  key={cat}
                  href={`/jewellery/${cat.toLowerCase()}`}
                  className="px-6 py-2.5 bg-warm-alabaster border border-champagne-border rounded-full text-xs font-semibold uppercase tracking-[0.08em] text-brand-dark hover:border-brand-teal hover:text-brand-teal transition-colors"
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between items-center mb-10 pb-5 border-b border-champagne-border">
              <span className="text-xs uppercase tracking-[0.08em] text-brand-rose-deep font-semibold tabular-nums">
                {products.length} Items Found
              </span>
              <div className="flex items-center gap-2 text-gray-600">
                <span className="text-xs uppercase tracking-[0.08em] font-semibold">Curated Matches</span>
                <SlidersHorizontal size={14} />
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 md:gap-8">
              {products.map((p) => (
                <ProductCard key={p.id || p._id} {...p} id={p.id || p._id} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Recommended Section */}
      <section className="bg-brand-dark py-16 mt-16 border-t border-brand-rose-gold/30">
        <div className="container mx-auto px-6 text-center">
            <h2 className="font-heading text-3xl md:text-4xl font-semibold text-white mb-3">Didn&apos;t find what you were looking for?</h2>
            <p className="text-gray-300 text-sm mb-8 max-w-xl mx-auto">Our stylists are ready to help you find the perfect piece for your collection.</p>
            <a 
              href="https://wa.me/919342661671"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-brand-teal text-white px-8 py-4 rounded-full font-semibold uppercase tracking-[0.08em] text-xs hover:bg-brand-teal-dark transition-colors"
            >
              Ask a Jewellery Stylist <ArrowRight size={15} />
            </a>
        </div>
      </section>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-warm-alabaster min-h-screen py-16 container mx-auto px-6">
          <ProductGridSkeleton count={8} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
        </div>
      }
    >
      <SearchResultsContent />
    </Suspense>
  );
}
