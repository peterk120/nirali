const path = require('path');

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.platform !== 'win32' ? { output: 'standalone' } : {}),
  experimental: {
    typedRoutes: true,
    outputFileTracingExcludes: {
      '*': [
        '**/node_modules/@nirali-sai/boutique/**',
        '**/node_modules/sharp/**',
      ],
    },
  },
  transpilePackages: [
    '@nirali-sai/ui',
    '@nirali-sai/utils',
    '@nirali-sai/types',
    '@nirali-sai/api-client'
  ],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'via.placeholder.com' },
    ],
  },
};

module.exports = nextConfig;
