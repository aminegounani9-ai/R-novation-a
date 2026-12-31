import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Revenir sur une rubrique déjà ouverte est instantané pendant 30 s ; chaque enregistrement rafraîchit.
  experimental: { staleTimes: { dynamic: 30 } },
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
