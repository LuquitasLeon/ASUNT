import type { NextConfig } from 'next';
import path from 'node:path';

const api = process.env.API_URL ?? 'http://127.0.0.1:4000';

const config: NextConfig = {
  turbopack: { root: path.join(import.meta.dirname, '../..') },
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], localPatterns: [{ pathname: '/media/**' }, { pathname: '/portada/**' }], minimumCacheTTL: 60 * 60 * 24 * 30 },
  // El navegador ve un solo dominio: la API nunca queda expuesta por separado.
  rewrites: async () => [
    { source: '/api/:path*', destination: `${api}/api/:path*` },
    { source: '/media/:path*', destination: `${api}/media/:path*` },
  ],
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'" },
      ],
    },
  ],
};

export default config;
