import type { Metadata } from 'next';
import { getProductBySlug } from '@/lib/api';
import ProductDetailClient from './ProductDetailClient';

async function fetchProductData(slug: string) {
  try {
    const response = await getProductBySlug(slug);
    if (response.success && response.data) {
      return response.data as any;
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await fetchProductData(params.slug);
  const name = product?.name || 'Artisanal Jewellery';
  const description =
    product?.description ||
    'Handcrafted micro-gold plated Indian jewellery from Niralisai Jewels.';
  const image = product?.image || product?.images?.[0] || '/img/Complete_Bridal_Sets.jpeg';

  return {
    title: name,
    description,
    alternates: {
      canonical: `/product/${params.slug}`,
    },
    openGraph: {
      title: `${name} | Niralisai Jewels`,
      description,
      images: [{ url: image, alt: name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const product = await fetchProductData(params.slug);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://niralisai.com';

  const productImages = product
    ? Array.from(
        new Set(
          [product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean)
        )
      )
    : [];

  const isInStock = product?.stock === undefined || product.stock > 0;

  const jsonLd = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        image: productImages.length > 0 ? productImages : [`${siteUrl}/img/HERITAGE.jpg`],
        description:
          product.description ||
          'Handcrafted on a skin-safe, nickel-free brass base with 1-micron antique micro-gold plating.',
        material: product.material || 'Micro-Gold Plated Brass',
        brand: {
          '@type': 'Brand',
          name: 'Niralisai Jewels',
        },
        offers: {
          '@type': 'Offer',
          url: `${siteUrl}/product/${params.slug}`,
          priceCurrency: 'INR',
          price: Number(product.price || 0),
          availability: isInStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
        ...(product.rating
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: Number(product.rating),
                reviewCount: Number(product.reviewCount || 1),
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <ProductDetailClient slug={params.slug} initialProduct={product} />
    </>
  );
}
