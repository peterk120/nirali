import type { Metadata } from 'next';
import { cormorantGaramond, montserrat } from '@/lib/fonts';
import './globals.css';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import AnnouncementBar from '../components/AnnouncementBar';
import BackToTop from '../components/BackToTop';
import Providers from '../components/Providers';
import PageTransition from '../components/PageTransition';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://niralisai.com'),
  alternates: {
    canonical: './',
  },
  title: {
    default: 'Niralisai Jewels | Artisanal Indian & Bridal Jewellery',
    template: '%s | Niralisai Jewels'
  },
  description: 'Heirloom-grade temple, kundan, and modern minimal jewellery. Micro-gold plated, nickel-free, and packaged in signature velvet keepsake boxes.',
  keywords: ['indian jewellery', 'temple jewellery', 'bridal jewellery', 'kundan', 'niralisai jewels', 'imitation jewellery'],
  openGraph: {
    title: 'Niralisai Jewels | Artisanal Indian & Bridal Jewellery',
    description: 'Heirloom-grade temple, kundan, and modern minimal jewellery with 1-micron micro-gold plating.',
    type: 'website',
    images: [
      {
        url: '/img/Complete_Bridal_Sets.jpeg',
        width: 1200,
        height: 630,
        alt: 'Niralisai Jewels Bridal Collection',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Niralisai Jewels | Artisanal Indian & Bridal Jewellery',
    description: 'Heirloom-grade temple, kundan, and modern minimal jewellery.',
    images: ['/img/Complete_Bridal_Sets.jpeg'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorantGaramond.variable} ${montserrat.variable}`} suppressHydrationWarning>
      <body className="font-body bg-warm-alabaster text-brand-dark antialiased min-h-screen flex flex-col">
        <Providers>
          <AnnouncementBar />
          <Navbar />
          <main className="flex-grow">
            <PageTransition>{children}</PageTransition>
          </main>
          <Footer />
          <WhatsAppButton />
          <BackToTop />
        </Providers>
      </body>
    </html>
  );
}