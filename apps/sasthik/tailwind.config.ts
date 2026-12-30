import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-emerald': '#0B3B2E',
        'brand-emerald-dark': '#06241C',
        'brand-silver': '#9AA5B1',
        'brand-silver-deep': '#4A5568',
        'brand-dark': '#111C1A',
        'warm-alabaster': '#FAF9F6',
        'brand-cream': '#F3F2EE',
        'silver-border': '#DCE0E2',
        'champagne-border': '#DCE0E2',
        'emerald-light': '#EDF3F1',
        'emerald-medium': '#D4E2DD',
        'silver-light': '#F1F4F6',
        'silver-medium': '#E2E8F0',
        'brand-teal': '#0B3B2E',
        'brand-teal-dark': '#06241C',
        'brand-rose-gold': '#9AA5B1',
        'brand-rose-deep': '#4A5568',
        'teal-light': '#EDF3F1',
        'teal-medium': '#D4E2DD',
        'rose-light': '#F1F4F6',
        'rose-medium': '#E2E8F0',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
        'slide-in-right': 'slide-in-right 0.35s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'slide-up': {
          from: { transform: 'translateY(20px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-right': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        'scale-in': {
          from: { transform: 'scale(0.9)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          from: { backgroundPosition: '-200% 0' },
          to: { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        luxury: '0 20px 60px rgba(17, 28, 26, 0.08)',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          md: '2rem',
          xl: '4rem',
        },
      },
      screens: {
        xs: '375px',
      },
    },
  },
  plugins: [],
};

export default config;
