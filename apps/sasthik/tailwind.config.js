/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Primary Royal Emerald & Brushed Silver Tokens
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
        // Semantic aliases for seamless component compatibility
        'brand-teal': '#0B3B2E',
        'brand-teal-dark': '#06241C',
        'brand-rose-gold': '#9AA5B1',
        'brand-rose-deep': '#4A5568',
        'teal-light': '#EDF3F1',
        'teal-medium': '#D4E2DD',
        'rose-light': '#F1F4F6',
        'rose-medium': '#E2E8F0',
        'bg-white': '#FAF9F6',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-heading)', 'Georgia', 'serif'],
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
