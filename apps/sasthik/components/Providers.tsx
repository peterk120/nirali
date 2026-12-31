'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Toaster } from 'react-hot-toast';
import QuickViewModal from './QuickViewModal';
import CartDrawer from './CartDrawer';
import VipDrawer from './VipDrawer';
import SearchSpotlight from './SearchSpotlight';
import SilkScroll from './SilkScroll';
import FestiveOverlay from './FestiveOverlay';
import RouteProgressBar from './RouteProgressBar';
import DeliveredReviewPrompt from './DeliveredReviewPrompt';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
    },
  },
});

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
        <SilkScroll />
        <RouteProgressBar />
        <FestiveOverlay />
        {children}
        <Toaster
          position="bottom-center"
          toastOptions={{
            style: {
              fontSize: '0.875rem',
              background: '#FAF9F6',
              border: '1px solid #DCE0E2',
              color: '#111C1A',
            },
            success: {
              iconTheme: {
                primary: '#0B3B2E',
                secondary: '#FAF9F6',
              },
            },
            error: {
              iconTheme: {
                primary: '#4A5568',
                secondary: '#FAF9F6',
              },
            },
          }}
        />
      </ThemeProvider>
      <QuickViewModal />
      <CartDrawer />
      <VipDrawer />
      <SearchSpotlight />
      <DeliveredReviewPrompt />
    </QueryClientProvider>
  );
}
