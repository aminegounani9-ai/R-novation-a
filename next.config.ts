import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Les polices du PDF sont lues sur le disque au moment de la génération.
  outputFileTracingIncludes: { '/**': ['./assets/fonts/*.ttf'] },
  headers: async () => [
    { source: '/(.*)', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    ] },
    { source: '/p/:chemin*', headers: [
      { key: 'X-Robots-Tag', value: 'noindex' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
    ] },
  ],
};
export default nextConfig;
