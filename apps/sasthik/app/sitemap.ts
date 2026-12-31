import type { MetadataRoute } from 'next';

const CATEGORY_ROUTES = [
  '',
  '/jewellery',
  '/jewellery/earrings',
  '/jewellery/necklaces',
  '/jewellery/bangles',
  '/jewellery/rings',
  '/jewellery/hair',
  '/jewellery/bridal',
  '/track-order',
  '/privacy-policy',
  '/terms',
  '/shipping-policy',
  '/refund-policy',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://niralisai.com';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

  const staticEntries: MetadataRoute.Sitemap = CATEGORY_ROUTES.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route.startsWith('/jewellery') ? 'daily' : 'monthly',
    priority: route === '' ? 1.0 : route.startsWith('/jewellery') ? 0.85 : 0.5,
  }));

  try {
    const res = await fetch(`${apiUrl}/products?limit=200`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return staticEntries;

    const json = await res.json();
    const list = Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.data?.data)
      ? json.data.data
      : [];

    const productEntries: MetadataRoute.Sitemap = list
      .filter((p: any) => p?.slug || p?._id || p?.id)
      .map((p: any) => ({
        url: `${siteUrl}/product/${p.slug || p._id || p.id}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
