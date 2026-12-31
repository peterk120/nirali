import { Star, Quote, CheckCircle2 } from 'lucide-react';

interface ReviewItem {
  _id?: string;
  userId?: string;
  userName?: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt?: string;
}

async function getLatestReviews(): Promise<ReviewItem[]> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const res = await fetch(`${apiUrl}/reviews`, { next: { revalidate: 60 } });
    if (!res.ok) return [];
    const json = await res.json();
    const list: ReviewItem[] = Array.isArray(json?.data?.data) ? json.data.data : [];

    // Show at most one latest review per customer on the Home Page
    const seenCustomers = new Set<string>();
    const uniqueReviews: ReviewItem[] = [];
    for (const rev of list) {
      const key = String(rev.userId || rev.userName || rev._id || Math.random()).toLowerCase();
      if (seenCustomers.has(key)) continue;
      seenCustomers.add(key);
      uniqueReviews.push(rev);
      if (uniqueReviews.length >= 3) break;
    }
    return uniqueReviews;
  } catch {
    return [];
  }
}

export default async function ClientReviewsStrip() {
  const reviews = await getLatestReviews();
  if (reviews.length === 0) return null;

  return (
    <section className="py-12 md:py-16 bg-warm-alabaster border-b border-silver-border">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-8 md:mb-10">
          <span className="text-[11px] uppercase tracking-[0.16em] text-brand-silver-deep font-semibold block mb-1.5">
            Client Stories &amp; Collector Notes
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-semibold text-brand-dark">
            Worn &amp; Loved Across India
          </h2>
        </div>

        <div
          className={`grid gap-5 md:gap-7 ${
            reviews.length === 1
              ? 'grid-cols-1 max-w-lg mx-auto'
              : reviews.length === 2
              ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
              : 'grid-cols-1 md:grid-cols-3'
          }`}
        >
          {reviews.map((rev, idx) => (
            <div
              key={rev._id || idx}
              className="bg-brand-cream border border-silver-border rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        className={
                          i < Math.round(rev.rating || 5)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-300'
                        }
                      />
                    ))}
                  </div>
                  <Quote size={16} className="text-brand-silver" />
                </div>

                {rev.title && !/^\d\s*★?\s*Review$/i.test(rev.title.trim()) && (
                  <p className="font-heading text-xl font-semibold text-brand-dark mb-1.5">
                    {rev.title}
                  </p>
                )}
                <p className="font-body text-sm text-gray-700 leading-relaxed mb-5">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-silver-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-brand-emerald text-white text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {(rev.userName || 'V').trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="font-semibold text-brand-dark capitalize">
                    {rev.userName || 'Verified Collector'}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-light text-brand-emerald text-[10px] font-semibold uppercase tracking-[0.06em]">
                  <CheckCircle2 size={11} /> Verified Buyer
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
